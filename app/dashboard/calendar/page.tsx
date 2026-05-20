import { CalendarDays } from "lucide-react";
import { getTenantScope } from "@/lib/auth/scope";
import { Appointment } from "@/models/Appointment";

type AppointmentRow = {
  _id: object;
  patientName: string;
  appointmentDate: Date;
  startTime: string;
  endTime: string;
  status: string;
};

export default async function CalendarPage() {
  const scope = await getTenantScope();
  const query = scope.clinicId ? { clinicId: scope.clinicId } : scope.doctorId ? { doctorId: scope.doctorId } : {};
  const appointments = await Appointment.find(query).sort({ appointmentDate: 1, startTime: 1 }).limit(30).lean<AppointmentRow[]>();

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-teal">Calendar</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy">Upcoming Schedule</h1>
        <p className="mt-2 text-muted">A practical calendar foundation using your saved appointments.</p>
      </div>
      <div className="grid gap-3">
        {appointments.map((appointment) => (
          <article key={String(appointment._id)} className="flex items-center gap-4 rounded-xl border border-border bg-white p-4 shadow-card">
            <div className="grid size-12 place-items-center rounded-xl bg-[#e7fbf7] text-teal">
              <CalendarDays className="size-5" />
            </div>
            <div>
              <p className="font-semibold text-navy">{appointment.patientName}</p>
              <p className="text-sm text-muted">
                {new Date(appointment.appointmentDate).toLocaleDateString("en-NG")} at {appointment.startTime} - {appointment.endTime}
              </p>
            </div>
            <span className="ml-auto rounded-full bg-[#eef6ff] px-3 py-1 text-xs font-bold capitalize text-blue">
              {appointment.status}
            </span>
          </article>
        ))}
        {appointments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-white p-8 text-center text-muted">
            No appointments scheduled yet.
          </div>
        ) : null}
      </div>
    </section>
  );
}
