import { connectToDatabase } from "@/lib/db/connect";
import {
  PLANS,
  TRIAL_CAPABILITIES,
  isPlanKey,
  type PlanCapabilities,
  type PlanKey,
} from "@/lib/plans";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

export type EntitlementStatus = "active" | "trial" | "expired" | "suspended";

export type Entitlements = PlanCapabilities & {
  planKey: PlanKey | "trial" | "none";
  status: EntitlementStatus;
  reason?: string;
};

const NONE_CAPABILITIES: PlanCapabilities = {
  doctorSeats: 0,
  advancedAnalytics: false,
  aiScheduling: false,
  prioritySupport: false,
  customWorkflows: false,
};

const NO_ACCESS: Entitlements = {
  ...NONE_CAPABILITIES,
  planKey: "none",
  status: "expired",
  reason: "An active subscription is required for this feature.",
};

export const SUPER_ADMIN_ENTITLEMENTS: Entitlements = {
  ...PLANS.clinic_enterprise_monthly.capabilities,
  planKey: "clinic_enterprise_monthly",
  status: "active",
};

export type EntitlementRecord = {
  subscriptionPlan?: unknown;
  subscriptionStatus?: unknown;
  subscriptionExpiry?: unknown;
  trialEndDate?: unknown;
  isSuspended?: unknown;
  isActive?: unknown;
};

function toDate(value: unknown): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Pure decision function so entitlement rules can be tested without a database.
 * Only a signed webhook should produce subscriptionStatus "active".
 */
export function evaluateEntitlements(record: EntitlementRecord, now: Date = new Date()): Entitlements {
  if (record.isSuspended === true || record.isActive === false) {
    return { ...NO_ACCESS, status: "suspended", reason: "This account is not active." };
  }

  const status = typeof record.subscriptionStatus === "string" ? record.subscriptionStatus : "trial";
  const planKey = record.subscriptionPlan;

  if (status === "active" && isPlanKey(planKey)) {
    // Legacy doctor records stored the paid expiry in trialEndDate.
    const expiry = toDate(record.subscriptionExpiry) ?? toDate(record.trialEndDate);
    if (!expiry || expiry.getTime() > now.getTime()) {
      return { ...PLANS[planKey].capabilities, planKey, status: "active" };
    }
    return { ...NO_ACCESS, planKey, reason: "The subscription has expired." };
  }

  const trialEnd = toDate(record.trialEndDate);
  if ((status === "trial" || status === "active") && trialEnd && trialEnd.getTime() > now.getTime()) {
    return { ...TRIAL_CAPABILITIES, planKey: "trial", status: "trial" };
  }

  return { ...NO_ACCESS, planKey: isPlanKey(planKey) ? planKey : "none" };
}

export async function getClinicEntitlements(clinicId?: string): Promise<Entitlements> {
  if (!clinicId) return NO_ACCESS;
  await connectToDatabase();
  const clinic = await Clinic.findById(clinicId)
    .select("subscriptionPlan subscriptionStatus subscriptionExpiry trialEndDate isSuspended")
    .lean<EntitlementRecord>();
  return clinic ? evaluateEntitlements(clinic) : NO_ACCESS;
}

export async function getDoctorEntitlements(doctorId?: string): Promise<Entitlements> {
  if (!doctorId) return NO_ACCESS;
  await connectToDatabase();
  const doctor = await Doctor.findById(doctorId)
    .select("subscriptionPlan subscriptionStatus subscriptionExpiry trialEndDate isActive")
    .lean<EntitlementRecord>();
  return doctor ? evaluateEntitlements(doctor) : NO_ACCESS;
}

/** Resolve the entitlements that govern the caller's tenant. */
export async function getScopeEntitlements(scope: {
  role?: string;
  clinicId?: string;
  doctorId?: string;
}): Promise<Entitlements> {
  if (scope.role === "super_admin") return SUPER_ADMIN_ENTITLEMENTS;
  if (scope.clinicId) return getClinicEntitlements(scope.clinicId);
  if (scope.doctorId) return getDoctorEntitlements(scope.doctorId);
  return NO_ACCESS;
}
