import { BarChart2, CalendarDays, Users } from "lucide-react";
import { StatsCard } from "@/components/shared/StatsCard";
import { getTenantScope } from "@/lib/auth/scope";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";

export default async function AnalyticsPage() {
  const scope = await getTenantScope();
  const tenantId = scope.clinicId ?? scope.doctorId;
  const appointmentQuery = scope.clinicId ? { clinicId: scope.clinicId } : scope.doctorId ? { doctorId: scope.doctorId } : {};
  const [patients, appointments, completed] = await Promise.all([
    tenantId ? Patient.countDocuments({ clinicId: tenantId }) : 0,
    Appointment.countDocuments(appointmentQuery),
    Appointment.countDocuments({ ...appointmentQuery, status: "completed" }),
  ]);
  const completionRate = appointments ? Math.round((completed / appointments) * 100) : 0;

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-teal">Analytics</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy">Practice Insights</h1>
        <p className="mt-2 text-muted">A lightweight analytics foundation for appointment and patient tracking.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard title="Total Patients" value={String(patients)} icon={<Users className="size-5" />} />
        <StatsCard title="Total Appointments" value={String(appointments)} icon={<CalendarDays className="size-5" />} color="blue" />
        <StatsCard title="Completion Rate" value={`${completionRate}%`} icon={<BarChart2 className="size-5" />} color="cyan" />
      </div>
    </section>
  );
}
