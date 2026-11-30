/** Serializable icon id for dashboard nav (passed from Server → Client Components). */
export type DashboardNavIconName =
  | "home"
  | "stethoscope"
  | "users"
  | "calendar"
  | "wrench"
  | "chart"
  | "layout"
  | "credit-card"
  | "settings"
  | "history"
  | "bell"
  | "more";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: DashboardNavIconName;
  roles: readonly string[];
  /** Show on mobile bottom bar (first 4 + More) */
  mobilePriority?: number;
};

export const DASHBOARD_NAV: DashboardNavItem[] = [
  { href: "/dashboard/clinic", label: "Overview", icon: "home", roles: ["clinic_admin", "super_admin"], mobilePriority: 0 },
  { href: "/dashboard/clinic/doctors", label: "Doctors", icon: "stethoscope", roles: ["clinic_admin", "super_admin"] },
  {
    href: "/dashboard/clinic/patients",
    label: "Patients",
    icon: "users",
    roles: ["clinic_admin", "super_admin"],
    mobilePriority: 3,
  },
  {
    href: "/dashboard/clinic/appointments",
    label: "Appointments",
    icon: "calendar",
    roles: ["clinic_admin", "super_admin"],
    mobilePriority: 1,
  },
  {
    href: "/dashboard/clinic/calendar",
    label: "Calendar",
    icon: "calendar",
    roles: ["clinic_admin", "super_admin"],
    mobilePriority: 2,
  },
  { href: "/dashboard/clinic/services", label: "Services", icon: "wrench", roles: ["clinic_admin", "super_admin"] },
  { href: "/dashboard/clinic/analytics", label: "Analytics", icon: "chart", roles: ["clinic_admin", "super_admin"] },
  { href: "/dashboard/clinic/landing-page", label: "Public page", icon: "layout", roles: ["clinic_admin", "super_admin"] },
  { href: "/dashboard/clinic/billing", label: "Billing", icon: "credit-card", roles: ["clinic_admin", "super_admin"] },
  { href: "/dashboard/clinic/settings", label: "Profile", icon: "settings", roles: ["clinic_admin", "super_admin"] },

  { href: "/dashboard/doctor", label: "Overview", icon: "home", roles: ["solo_doctor", "clinic_doctor"], mobilePriority: 0 },
  {
    href: "/dashboard/doctor/appointments",
    label: "Appointments",
    icon: "calendar",
    roles: ["solo_doctor", "clinic_doctor"],
    mobilePriority: 1,
  },
  {
    href: "/dashboard/doctor/calendar",
    label: "Calendar",
    icon: "calendar",
    roles: ["solo_doctor", "clinic_doctor"],
    mobilePriority: 2,
  },
  {
    href: "/dashboard/doctor/patients",
    label: "Patients",
    icon: "users",
    roles: ["solo_doctor", "clinic_doctor"],
    mobilePriority: 3,
  },
  { href: "/dashboard/doctor/services", label: "Services", icon: "wrench", roles: ["solo_doctor", "clinic_doctor"] },
  { href: "/dashboard/doctor/availability", label: "Availability", icon: "stethoscope", roles: ["solo_doctor", "clinic_doctor"] },
  { href: "/dashboard/doctor/analytics", label: "Analytics", icon: "chart", roles: ["solo_doctor", "clinic_doctor"] },
  { href: "/dashboard/doctor/landing-page", label: "Public page", icon: "layout", roles: ["solo_doctor", "clinic_doctor"] },
  { href: "/dashboard/doctor/billing", label: "Billing", icon: "credit-card", roles: ["solo_doctor", "clinic_doctor"] },
  { href: "/dashboard/doctor/settings", label: "Profile", icon: "settings", roles: ["solo_doctor", "clinic_doctor"] },

  {
    href: "/dashboard/activity",
    label: "Activity",
    icon: "history",
    roles: ["clinic_admin", "solo_doctor", "clinic_doctor", "super_admin"],
  },
  {
    href: "/dashboard/notifications",
    label: "Notifications",
    icon: "bell",
    roles: ["clinic_admin", "solo_doctor", "clinic_doctor", "super_admin"],
  },
  { href: "/dashboard/integrations", label: "Integrations", icon: "wrench", roles: ["clinic_admin", "super_admin", "solo_doctor"] },
  { href: "/dashboard/analytics", label: "Analytics", icon: "chart", roles: ["super_admin"] },
  { href: "/dashboard/admin", label: "Admin console", icon: "settings", roles: ["super_admin"] },
];

export const MOBILE_MORE_ITEM = {
  href: "#more",
  label: "More",
  icon: "more",
} as const;

export function navForRole(role: string): DashboardNavItem[] {
  return DASHBOARD_NAV.filter((item) => item.roles.includes(role));
}

export function mobileTabItems(role: string): DashboardNavItem[] {
  const items = navForRole(role)
    .filter((i) => i.mobilePriority !== undefined)
    .sort((a, b) => (a.mobilePriority ?? 0) - (b.mobilePriority ?? 0));
  return items.slice(0, 4);
}
