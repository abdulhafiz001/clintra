import { Calendar, Stethoscope, TrendingUp, Users } from "lucide-react";
import { StatsCard } from "@/components/shared/StatsCard";
import { ButtonLink } from "@/components/ui/button";

type DashboardHomeProps = {
  variant: "clinic" | "doctor";
};

export function DashboardHome({ variant }: DashboardHomeProps) {
  const isClinic = variant === "clinic";

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Today's Appointments" value="0" change="Ready for bookings" trend="flat" icon={<Calendar className="size-6" />} />
        <StatsCard title={isClinic ? "Total Patients" : "My Patients"} value="0" change="No patients yet" trend="flat" icon={<Users className="size-6" />} color="blue" />
        <StatsCard title={isClinic ? "Active Doctors" : "Profile Views"} value={isClinic ? "1" : "0"} change="Setup in progress" trend="flat" icon={<Stethoscope className="size-6" />} color="cyan" />
        <StatsCard title="This Month" value="₦0" change="Manual tracking" trend="flat" icon={<TrendingUp className="size-6" />} color="navy" />
      </div>
      <section className="rounded-2xl border border-border bg-white p-6 shadow-card">
        <h2 className="font-display text-xl font-bold text-navy">Quick actions</h2>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href={isClinic ? "/dashboard/clinic/appointments" : "/dashboard/doctor/appointments"}>New Appointment</ButtonLink>
          <ButtonLink href={isClinic ? "/dashboard/clinic/patients" : "/dashboard/doctor/patients"} variant="outline">Add Patient</ButtonLink>
          <ButtonLink href={isClinic ? "/dashboard/clinic/landing-page" : "/dashboard/doctor/landing-page"} variant="outline">Manage Public Page</ButtonLink>
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-white p-6 shadow-card">
        <h2 className="font-display text-xl font-bold text-navy">Recent activity</h2>
        <p className="mt-3 text-sm text-muted">Activity will appear here as appointments, patients, and profile updates are created.</p>
      </section>
    </div>
  );
}
