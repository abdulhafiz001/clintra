import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  BarChart2,
  Bell,
  Calendar,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  Stethoscope,
  Users,
} from "lucide-react";
import { getRoleRedirectPath } from "@/lib/auth/redirects";

type DashboardShellProps = {
  role?: string;
  email?: string | null;
  title: string;
  children: ReactNode;
};

const clinicNav = [
  { label: "Overview", href: "/dashboard/clinic", icon: LayoutDashboard },
  { label: "Doctors", href: "/dashboard/clinic/doctors", icon: Stethoscope },
  { label: "Patients", href: "/dashboard/clinic/patients", icon: Users },
  { label: "Appointments", href: "/dashboard/clinic/appointments", icon: Calendar },
  { label: "Calendar", href: "/dashboard/clinic/calendar", icon: Calendar },
  { label: "Services", href: "/dashboard/clinic/services", icon: BarChart2 },
  { label: "Billing", href: "/dashboard/clinic/billing", icon: CreditCard },
  { label: "Settings", href: "/dashboard/clinic/settings", icon: Settings },
];

const doctorNav = [
  { label: "Overview", href: "/dashboard/doctor", icon: LayoutDashboard },
  { label: "Appointments", href: "/dashboard/doctor/appointments", icon: Calendar },
  { label: "Calendar", href: "/dashboard/doctor/calendar", icon: Calendar },
  { label: "Patients", href: "/dashboard/doctor/patients", icon: Users },
  { label: "Availability", href: "/dashboard/doctor/availability", icon: Stethoscope },
  { label: "Billing", href: "/dashboard/doctor/billing", icon: CreditCard },
  { label: "Settings", href: "/dashboard/doctor/settings", icon: Settings },
];

export function DashboardShell({ role, email, title, children }: DashboardShellProps) {
  const nav = role === "clinic_admin" ? clinicNav : doctorNav;

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="bg-navy px-5 py-6 text-white lg:min-h-screen">
        <Link className="flex items-center gap-3" href={getRoleRedirectPath(role)}>
          <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={44} height={44} />
          <div>
            <p className="font-display text-lg font-bold">Clintra</p>
            <p className="text-xs text-[#b8e8df]">Care. Connect. Clintra.</p>
          </div>
        </Link>
        <div className="mt-8 rounded-xl border border-white/10 bg-white/10 p-4">
          <p className="text-sm font-semibold">{email ?? "Clintra user"}</p>
          <p className="mt-1 rounded-md bg-teal px-2 py-1 text-xs font-bold text-navy">{role ?? "user"}</p>
        </div>
        <nav className="mt-8 grid gap-2">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#cbd5e1] transition hover:bg-white/10 hover:text-white"
                href={item.href}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link
          className="mt-8 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#cbd5e1] hover:bg-white/10"
          href="/api/auth/signout"
        >
          <LogOut className="size-4" />
          Logout
        </Link>
      </aside>
      <div>
        <header className="flex items-center justify-between border-b border-border bg-white px-6 py-5">
          <div>
            <p className="text-sm font-semibold text-teal">Dashboard</p>
            <h1 className="font-display text-2xl font-bold text-navy">{title}</h1>
          </div>
          <Link className="relative rounded-xl border border-border p-3 text-navy" href="/dashboard/notifications">
            <Bell className="size-5" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-teal" />
          </Link>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
