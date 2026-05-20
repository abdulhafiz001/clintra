import { DoctorPatientsCRM, type AppointmentSummary, type PatientDto } from "@/components/dashboard/DoctorPatientsCRM";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";

export default async function DoctorPatientsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  if (!scope.doctorId) {
    return (
      <p className="text-muted-foreground text-sm">Sign in as a doctor to manage patients.</p>
    );
  }

  const [patientDocs, appointmentDocs] = await Promise.all([
    Patient.find({ doctorId: scope.doctorId }).sort({ createdAt: -1 }).lean(),
    Appointment.find({ doctorId: scope.doctorId })
      .sort({ appointmentDate: -1 })
      .limit(400)
      .lean(),
  ]);

  const initialPatients: PatientDto[] = patientDocs.map((p) => ({
    id: String(p._id),
    firstName: p.firstName,
    lastName: p.lastName,
    phone: p.phone,
    email: p.email ?? "",
    notes: p.notes ?? "",
  }));

  const initialAppointments: AppointmentSummary[] = appointmentDocs.map((a) => ({
    id: String(a._id),
    patientId: a.patientId ? String(a.patientId) : "",
    patientName: a.patientName,
    patientPhone: a.patientPhone,
    appointmentDate:
      a.appointmentDate instanceof Date ? a.appointmentDate.toISOString() : String(a.appointmentDate),
    startTime: a.startTime,
    status: a.status,
  }));

  return <DoctorPatientsCRM initialPatients={initialPatients} initialAppointments={initialAppointments} />;
}
