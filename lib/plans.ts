export type PlanKey =
  | "solo_monthly"
  | "solo_yearly"
  | "clinic_starter_monthly"
  | "clinic_growth_monthly"
  | "clinic_enterprise_monthly";

export type BillingPlan = {
  key: PlanKey;
  name: string;
  audience: "solo" | "clinic";
  price: number;
  interval: "monthly" | "yearly";
  description: string;
  features: string[];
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
  },
  solo_yearly: {
    key: "solo_yearly",
    name: "Solo Doctor Yearly",
    audience: "solo",
    price: 4800000,
    interval: "yearly",
    description: "Two months free for solo practices ready to grow.",
    features: ["Everything in Solo", "Annual savings", "Priority onboarding"],
  },
  clinic_starter_monthly: {
    key: "clinic_starter_monthly",
    name: "Clinic Starter",
    audience: "clinic",
    price: 1500000,
    interval: "monthly",
    description: "For small clinics starting with digital appointments.",
    features: ["Clinic landing page", "Up to 3 doctors", "Appointment dashboard", "Basic analytics"],
  },
  clinic_growth_monthly: {
    key: "clinic_growth_monthly",
    name: "Clinic Growth",
    audience: "clinic",
    price: 3000000,
    interval: "monthly",
    description: "For growing clinics managing multiple doctors and services.",
    features: ["Up to 10 doctors", "AI scheduling", "Landing page CMS", "Advanced analytics"],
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
  },
};

export const PRICING_CARDS = [
  PLANS.solo_monthly,
  PLANS.clinic_starter_monthly,
  PLANS.clinic_growth_monthly,
  PLANS.clinic_enterprise_monthly,
];
