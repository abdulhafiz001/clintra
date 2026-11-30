import { NextResponse } from "next/server";
import { serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { initializePaystackTransaction } from "@/lib/integrations/paystack";
import { getPaystackPlanCode, isPlanKey, PLANS } from "@/lib/plans";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

export async function POST(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();

    const payload: unknown = await request.json();
    const planKey =
      payload && typeof payload === "object" && "planKey" in payload ? payload.planKey : undefined;

    if (!isPlanKey(planKey)) {
      return validationError("Select a valid plan.");
    }
    const plan = PLANS[planKey];

    const isClinicPlan = plan.audience === "clinic";
    if (isClinicPlan && (scope.role !== "clinic_admin" || !scope.clinicId)) {
      return validationError("Clinic plans require a clinic administrator account.");
    }
    if (!isClinicPlan && scope.role !== "solo_doctor" && scope.role !== "clinic_doctor") {
      return validationError("This plan is for doctor accounts.");
    }

    await connectToDatabase();

    const metadata: Record<string, string> = {
      userId: scope.userId,
      role: scope.role,
      planKey,
    };
    if (scope.clinicId) metadata.clinicId = scope.clinicId;
    if (scope.doctorId) metadata.doctorId = scope.doctorId;

    let customerId: string | undefined;
    if (scope.clinicId) {
      const clinic = await Clinic.findById(scope.clinicId).select("paystackCustomerId email").lean<{
        paystackCustomerId?: string;
        email?: string;
      }>();
      customerId = clinic?.paystackCustomerId || undefined;
      if (!metadata.email && clinic?.email) metadata.email = clinic.email;
    } else if (scope.doctorId) {
      const doctor = await Doctor.findById(scope.doctorId).select("paystackCustomerId email").lean<{
        paystackCustomerId?: string;
        email?: string;
      }>();
      customerId = doctor?.paystackCustomerId || undefined;
      if (!metadata.email && doctor?.email) metadata.email = doctor.email;
    }

    const planCode = getPaystackPlanCode(planKey);
    const callbackUrl = process.env.NEXT_PUBLIC_APP_URL
      ? `${process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/dashboard/billing/callback`
      : undefined;

    // Keep the provider's envelope shape: the billing panels already read
    // json.data.data.authorization_url.
    const transaction = await initializePaystackTransaction(
      scope.email ?? "",
      plan.price,
      metadata,
      { plan: planCode, callbackUrl, customerId },
    );

    return NextResponse.json({ success: true, data: transaction });
  } catch (error) {
    return serverError(error, "Unable to initialize subscription.");
  }
}
