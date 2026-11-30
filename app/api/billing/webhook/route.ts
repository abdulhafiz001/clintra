import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { sendSubscriptionReceipt } from "@/lib/email/receipt";
import { isPlanKey, PLANS, type PlanKey } from "@/lib/plans";
import { BillingEvent } from "@/models/BillingEvent";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

type BillingTarget = { type: "clinic" | "doctor"; id: string };

type PaystackEvent = {
  event?: string;
  id?: string | number;
  data?: {
    id?: string | number;
    reference?: string;
    status?: string;
    amount?: number;
    paid_at?: string;
    date?: string;
    customer?: { id?: string | number; email?: string };
    customer_id?: string | number;
    subscription?: { id?: string | number; status?: string };
    metadata?: Record<string, string>;
  };
};

const SUCCESS_EVENTS = new Set([
  "charge.success",
  "invoice.success",
  "subscription.active",
  "subscription.renewed",
]);
const FAILURE_EVENTS = new Set([
  "charge.failed",
  "invoice.failed",
  "invoice.payment_failed",
  "subscription.failed",
]);
const CANCEL_EVENTS = new Set(["subscription.disable", "subscription.cancelled", "subscription.expired"]);
const REFUND_EVENTS = new Set(["refund.created", "charge.refunded", "refund.processed"]);
const DISPUTE_EVENTS = new Set(["dispute.create", "dispute.created"]);

export type BillingEventAction = "activate" | "fail" | "cancel" | "refund" | "dispute" | "ignore";

export function classifyBillingEvent(eventName: string): BillingEventAction {
  if (SUCCESS_EVENTS.has(eventName)) return "activate";
  if (FAILURE_EVENTS.has(eventName)) return "fail";
  if (CANCEL_EVENTS.has(eventName)) return "cancel";
  if (REFUND_EVENTS.has(eventName)) return "refund";
  if (DISPUTE_EVENTS.has(eventName)) return "dispute";
  return "ignore";
}

function signatureMatches(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  return timingSafeEqual(Buffer.from(expected, "utf8"), Buffer.from(signature.toLowerCase(), "utf8"));
}

export function expiryForEvent(planKey: PlanKey, paidAt?: string): Date {
  const paid = paidAt ? new Date(paidAt) : new Date();
  const base = Number.isNaN(paid.getTime()) ? new Date() : paid;
  const days = PLANS[planKey].interval === "yearly" ? 365 : 30;
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
}

async function findTarget(
  metadata: Record<string, string>,
  customerId?: string,
  subscriptionId?: string,
): Promise<BillingTarget | null> {
  if (metadata.clinicId) return { type: "clinic", id: metadata.clinicId };
  if (metadata.doctorId) return { type: "doctor", id: metadata.doctorId };

  if (customerId) {
    const clinic = await Clinic.findOne({ paystackCustomerId: customerId }).select("_id").lean<{ _id: unknown }>();
    if (clinic) return { type: "clinic", id: String(clinic._id) };
    const doctor = await Doctor.findOne({ paystackCustomerId: customerId }).select("_id").lean<{ _id: unknown }>();
    if (doctor) return { type: "doctor", id: String(doctor._id) };
  }

  if (subscriptionId) {
    const clinic = await Clinic.findOne({ paystackSubscriptionId: subscriptionId }).select("_id").lean<{ _id: unknown }>();
    if (clinic) return { type: "clinic", id: String(clinic._id) };
    const doctor = await Doctor.findOne({ paystackSubscriptionId: subscriptionId }).select("_id").lean<{ _id: unknown }>();
    if (doctor) return { type: "doctor", id: String(doctor._id) };
  }

  return null;
}

async function currentPlan(target: BillingTarget): Promise<PlanKey | undefined> {
  const projection = "subscriptionPlan";
  const record =
    target.type === "clinic"
      ? await Clinic.findById(target.id).select(projection).lean<{ subscriptionPlan?: string }>()
      : await Doctor.findById(target.id).select(projection).lean<{ subscriptionPlan?: string }>();
  return record && isPlanKey(record.subscriptionPlan) ? record.subscriptionPlan : undefined;
}

async function updateTarget(target: BillingTarget, update: Record<string, unknown>) {
  const model = target.type === "clinic" ? Clinic : Doctor;
  await model.findByIdAndUpdate(target.id, { $set: update });
}

export function audienceMatches(planKey: PlanKey, target: BillingTarget, role?: string): boolean {
  const plan = PLANS[planKey];
  if (plan.audience === "clinic" && target.type !== "clinic") return false;
  if (plan.audience === "solo" && target.type !== "doctor") return false;
  if (role === "clinic_admin" && target.type !== "clinic") return false;
  if ((role === "solo_doctor" || role === "clinic_doctor") && target.type !== "doctor") return false;
  return true;
}

async function sendReceipt(
  target: BillingTarget,
  planKey: PlanKey,
  data: NonNullable<PaystackEvent["data"]>,
  renewal: boolean,
) {
  const projection = "email firstName lastName name";
  const record =
    target.type === "clinic"
      ? await Clinic.findById(target.id).select(projection).lean<{ email?: string; name?: string }>()
      : await Doctor.findById(target.id)
          .select(projection)
          .lean<{ email?: string; firstName?: string; lastName?: string }>();

  const to = record?.email;
  if (!to) return;
  const name =
    target.type === "clinic"
      ? (record as { name?: string } | null)?.name ?? "there"
      : `Dr. ${(record as { firstName?: string } | null)?.firstName ?? ""} ${(record as { lastName?: string } | null)?.lastName ?? ""}`.trim();

  await sendSubscriptionReceipt({
    to,
    name,
    planName: PLANS[planKey].name,
    amountKobo: typeof data.amount === "number" ? data.amount : undefined,
    reference: data.reference,
    renewal,
  });
}

async function processEvent(
  eventName: string,
  data: NonNullable<PaystackEvent["data"]>,
): Promise<{ outcome: string; planKey?: string }> {
  const metadata = data.metadata ?? {};
  const customerId = data.customer?.id ? String(data.customer.id) : data.customer_id ? String(data.customer_id) : undefined;
  const subscriptionId = data.subscription?.id ? String(data.subscription.id) : undefined;
  const target = await findTarget(metadata, customerId, subscriptionId);
  if (!target) {
    return { outcome: "ignored_no_target" };
  }

  const action = classifyBillingEvent(eventName);
  const isRenewal = eventName === "subscription.renewed" || eventName === "invoice.success";

  if (action === "activate") {
    const metadataPlan = isPlanKey(metadata.planKey) ? metadata.planKey : undefined;
    const planKey = metadataPlan ?? (await currentPlan(target));
    if (!planKey || !audienceMatches(planKey, target, metadata.role)) {
      return { outcome: "ignored_invalid_plan" };
    }

    const update: Record<string, unknown> = {
      subscriptionPlan: planKey,
      subscriptionStatus: "active",
      subscriptionExpiry: expiryForEvent(planKey, data.paid_at ?? data.date),
    };
    if (customerId) update.paystackCustomerId = customerId;
    if (subscriptionId) update.paystackSubscriptionId = subscriptionId;
    await updateTarget(target, update);

    try {
      await sendReceipt(target, planKey, data, isRenewal);
    } catch (error) {
      console.error("[paystack-webhook] receipt email failed", error);
    }

    console.log("[paystack-webhook] entitlement activated", target.type, target.id, planKey);
    return { outcome: "activated", planKey };
  }

  if (action !== "ignore") {
    const status =
      action === "fail"
        ? "past_due"
        : action === "cancel"
          ? "cancelled"
          : action === "refund"
            ? "refunded"
            : "on_hold";
    const update: Record<string, unknown> = {
      subscriptionStatus: status,
      subscriptionExpiry: new Date(0),
    };
    // A stale failure for an old subscription must not cancel a newer one.
    if (subscriptionId) update.paystackSubscriptionId = subscriptionId;
    await updateTarget(target, update);

    console.log("[paystack-webhook] entitlement state changed", target.type, target.id, status);
    return { outcome: status };
  }

  return { outcome: "ignored_unhandled_event" };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

export async function POST(request: Request) {
  // A webhook that accepts unsigned events is an open door to plan upgrades. Fail closed.
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[paystack-webhook] PAYSTACK_WEBHOOK_SECRET is not configured");
    return NextResponse.json({ success: false, error: "Webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("x-paystack-signature");
  const rawBody = await request.text();

  if (!signatureMatches(rawBody, signature, secret)) {
    console.warn("[paystack-webhook] Invalid signature");
    return NextResponse.json({ success: false, error: "Invalid signature." }, { status: 401 });
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(rawBody) as PaystackEvent;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid payload." }, { status: 400 });
  }

  const eventName = event.event ?? "";
  const eventId = String(event.id ?? event.data?.id ?? event.data?.reference ?? "");
  if (!eventId) {
    return NextResponse.json({ success: false, error: "Event id is required." }, { status: 400 });
  }

  await connectToDatabase();

  // Claim the event first so concurrent retries cannot both grant access.
  try {
    const existing = await BillingEvent.findOneAndUpdate(
      { eventId },
      {
        $setOnInsert: {
          eventId,
          eventType: eventName,
          reference: event.data?.reference,
          outcome: "processing",
        },
      },
      { upsert: true, new: false },
    );
    if (existing) {
      return NextResponse.json({ success: true, message: "Duplicate event ignored." });
    }
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return NextResponse.json({ success: true, message: "Duplicate event ignored." });
    }
    throw error;
  }

  try {
    const result = await processEvent(eventName, event.data ?? {});
    await BillingEvent.updateOne(
      { eventId },
      { $set: { outcome: result.outcome, planKey: result.planKey } },
    );
    return NextResponse.json({ success: true, message: "Webhook processed." });
  } catch (error) {
    // Release the claim so a genuine retry can succeed.
    await BillingEvent.deleteOne({ eventId });
    throw error;
  }
}
