import { AppointmentsTable } from "@/components/dashboard/AppointmentsTable";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";

export default async function DoctorAppointmentsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const list = scope.doctorId
    ? await Appointment.find({ doctorId: scope.doctorId }).sort({ appointmentDate: -1 }).lean()
    : [];

  return <AppointmentsTable initial={JSON.parse(JSON.stringify(list)) as never} />;
}
