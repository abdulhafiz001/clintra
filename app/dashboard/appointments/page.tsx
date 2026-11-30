import { AppointmentsWorkspace } from "@/components/dashboard/AppointmentsWorkspace";
import { getTenantScope } from "@/lib/auth/scope";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";

type AppointmentRow = {
  _id: object;
  patientName: string;
  patientPhone: string;
  appointmentDate: Date;
  startTime: string;
  endTime: string;
  status: string;
};

type DoctorOption = {
  _id: object;
  firstName: string;
  lastName: string;
  appointmentDuration?: number;
};

export default async function AppointmentsPage() {
  const scope = await getTenantScope();
  const query = scope.clinicId ? { clinicId: scope.clinicId } : scope.doctorId ? { doctorId: scope.doctorId } : {};
  const [appointments, doctors] = await Promise.all([
    Appointment.find(query).sort({ appointmentDate: 1, startTime: 1 }).lean<AppointmentRow[]>(),
    Doctor.find(scope.clinicId ? { clinicId: scope.clinicId } : scope.doctorId ? { _id: scope.doctorId } : {})
      .select("_id firstName lastName appointmentDuration")
      .lean<DoctorOption[]>(),
  ]);
  const rows = appointments.map((appointment) => ({
    id: String(appointment._id),
    patient: appointment.patientName,
    phone: appointment.patientPhone,
    date: new Date(appointment.appointmentDate).toLocaleDateString("en-NG"),
    time: `${appointment.startTime} - ${appointment.endTime}`,
    status: appointment.status,
  }));

  return (
    <AppointmentsWorkspace
      title="Appointments"
      description="Schedule and track patient appointments."
      endpoint="/api/appointments"
      createLabel="Schedule Appointment"
      rows={rows}
      columns={[
        { key: "patient", header: "Patient", sortable: true },
        { key: "phone", header: "Phone" },
        { key: "date", header: "Date" },
        { key: "time", header: "Time" },
        { key: "status", header: "Status" },
      ]}
      fields={[
        {
          name: "doctorId",
          label: "Doctor",
          type: "select",
          options: doctors.map((doctor) => String(doctor._id)),
          required: true,
        },
        { name: "patientName", label: "Patient Name", required: true },
        { name: "patientPhone", label: "Patient Phone", type: "tel", required: true },
        { name: "patientEmail", label: "Patient Email", type: "email" },
        { name: "appointmentDate", label: "Date", type: "date", required: true },
        { name: "startTime", label: "Start Time", type: "time", required: true },
        { name: "endTime", label: "End Time", type: "time", required: true },
        { name: "repeatWeeks", label: "Extra weekly copies (0–8)", type: "number" },
        { name: "reason", label: "Reason", type: "textarea" },
      ]}
      doctors={doctors.map((doctor) => ({
        id: String(doctor._id),
        label: `Dr. ${doctor.firstName} ${doctor.lastName}`,
        duration: doctor.appointmentDuration ?? 30,
      }))}
    />
  );
}
