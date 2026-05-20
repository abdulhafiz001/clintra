export const roleDashboardPaths = {
  clinic_admin: "/dashboard/clinic",
  solo_doctor: "/dashboard/doctor",
  clinic_doctor: "/dashboard/doctor",
  super_admin: "/dashboard",
} as const;

export type ClintraRole = keyof typeof roleDashboardPaths;

export function getRoleRedirectPath(role?: string) {
  if (role && role in roleDashboardPaths) {
    return roleDashboardPaths[role as ClintraRole];
  }

  return "/dashboard";
}

export function getOnboardingPath(role?: string) {
  if (role === "clinic_admin") {
    return "/onboarding/clinic";
  }

  if (role === "solo_doctor" || role === "clinic_doctor") {
    return "/onboarding/doctor";
  }

  return "/dashboard";
}
