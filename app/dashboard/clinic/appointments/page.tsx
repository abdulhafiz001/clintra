import { AppointmentsTable } from "@/components/dashboard/AppointmentsTable";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";

export default async function ClinicAppointmentsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const filter = scope.clinicId ? { clinicId: scope.clinicId } : null;
  const list = filter
    ? await Appointment.find(filter).sort({ appointmentDate: -1 }).lean()
    : [];

  return <AppointmentsTable initial={JSON.parse(JSON.stringify(list)) as never} />;
}
