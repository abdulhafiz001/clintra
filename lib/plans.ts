export type PlanKey =
  | "solo_monthly"
  | "solo_yearly"
  | "clinic_starter_monthly"
  | "clinic_growth_monthly"
  | "clinic_enterprise_monthly";

export type PlanCapabilities = {
  /** Number of clinic doctors allowed; Infinity means unlimited. */
  doctorSeats: number;
  advancedAnalytics: boolean;
  aiScheduling: boolean;
  prioritySupport: boolean;
  customWorkflows: boolean;
};

export type BillingPlan = {
  key: PlanKey;
  name: string;
  audience: "solo" | "clinic";
  price: number;
  interval: "monthly" | "yearly";
  description: string;
  features: string[];
  capabilities: PlanCapabilities;
  highlighted?: boolean;
};

export const PLANS: Record<PlanKey, BillingPlan> = {
  solo_monthly: {
    key: "solo_monthly",
    name: "Solo Doctor",
    audience: "solo",
    price: 500000,
    interval: "monthly",
    description: "For individual doctors with a private practice.",
    features: ["Doctor landing page", "Online booking", "Patient records", "SMS reminders"],
    capabilities: {
      doctorSeats: 1,
      advancedAnalytics: false,
      aiScheduling: true,
      prioritySupport: false,
      customWorkflows: false,
    },
  },
  solo_yearly: {
    key: "solo_yearly",
    name: "Solo Doctor Yearly",
    audience: "solo",
    price: 4800000,
    interval: "yearly",
    description: "Two months free for solo practices ready to grow.",
    features: ["Everything in Solo", "Annual savings", "Priority onboarding"],
    capabilities: {
      doctorSeats: 1,
      advancedAnalytics: false,
      aiScheduling: true,
      prioritySupport: true,
      customWorkflows: false,
    },
  },
  clinic_starter_monthly: {
    key: "clinic_starter_monthly",
    name: "Clinic Starter",
    audience: "clinic",
    price: 1500000,
    interval: "monthly",
    description: "For small clinics starting with digital appointments.",
    features: ["Clinic landing page", "Up to 3 doctors", "Appointment dashboard", "Basic analytics"],
    capabilities: {
      doctorSeats: 3,
      advancedAnalytics: false,
      aiScheduling: false,
      prioritySupport: false,
      customWorkflows: false,
    },
  },
  clinic_growth_monthly: {
    key: "clinic_growth_monthly",
    name: "Clinic Growth",
    audience: "clinic",
    price: 3000000,
    interval: "monthly",
    description: "For growing clinics managing multiple doctors and services.",
    features: ["Up to 10 doctors", "AI scheduling", "Landing page CMS", "Advanced analytics"],
    capabilities: {
      doctorSeats: 10,
      advancedAnalytics: true,
      aiScheduling: true,
      prioritySupport: false,
      customWorkflows: false,
    },
    highlighted: true,
  },
  clinic_enterprise_monthly: {
    key: "clinic_enterprise_monthly",
    name: "Clinic Enterprise",
    audience: "clinic",
    price: 6000000,
    interval: "monthly",
    description: "For large clinics and specialist centres.",
    features: ["Unlimited doctors", "Priority support", "Custom workflows", "Dedicated onboarding"],
    capabilities: {
      doctorSeats: Number.POSITIVE_INFINITY,
      advancedAnalytics: true,
      aiScheduling: true,
      prioritySupport: true,
      customWorkflows: true,
    },
  },
};

/** What an unverified/trial account can use before it pays. */
export const TRIAL_CAPABILITIES: PlanCapabilities = {
  doctorSeats: 2,
  advancedAnalytics: false,
  aiScheduling: true,
  prioritySupport: false,
  customWorkflows: false,
};

export const PRICING_CARDS = [
  PLANS.solo_monthly,
  PLANS.clinic_starter_monthly,
  PLANS.clinic_growth_monthly,
  PLANS.clinic_enterprise_monthly,
];

export function isPlanKey(value: unknown): value is PlanKey {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(PLANS, value);
}

/** Resolve a plan key only when it matches the requested audience. */
export function resolvePlanKeyForAudience(
  value: unknown,
  audience: BillingPlan["audience"],
): PlanKey | undefined {
  if (!isPlanKey(value)) return undefined;
  return PLANS[value].audience === audience ? value : undefined;
}

/** Where a plan-specific signup should start, with only a validated key carried. */
export function planRegistrationHref(plan: BillingPlan) {
  const base = plan.audience === "clinic" ? "/register/clinic" : "/register/doctor";
  return `${base}?planKey=${encodeURIComponent(plan.key)}`;
}

const PAYSTACK_PLAN_ENV: Record<PlanKey, string> = {
  solo_monthly: "PAYSTACK_PLAN_SOLO_MONTHLY",
  solo_yearly: "PAYSTACK_PLAN_SOLO_YEARLY",
  clinic_starter_monthly: "PAYSTACK_PLAN_CLINIC_STARTER_MONTHLY",
  clinic_growth_monthly: "PAYSTACK_PLAN_CLINIC_GROWTH_MONTHLY",
  clinic_enterprise_monthly: "PAYSTACK_PLAN_CLINIC_ENTERPRISE_MONTHLY",
};

/**
 * Recurring checkout is enabled per plan by configuring its Paystack plan code.
 * When no code exists the existing one-off checkout stays in place, so a
 * partially configured environment never sends a plan code to Paystack.
 */
export function getPaystackPlanCode(planKey: PlanKey): string | undefined {
  const code = process.env[PAYSTACK_PLAN_ENV[planKey]];
  return code?.trim() || undefined;
}

