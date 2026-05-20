import { ResourceManager } from "@/components/dashboard/ResourceManager";
import { getTenantScope } from "@/lib/auth/scope";
import { MEDICAL_SPECIALTIES } from "@/lib/constants";
import { Doctor } from "@/models/Doctor";

type DoctorRow = {
  _id: object;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  specialty: string;
  consultationFee?: number;
};

export default async function DoctorsPage() {
  const scope = await getTenantScope();
  const query = scope.clinicId ? { clinicId: scope.clinicId } : scope.doctorId ? { _id: scope.doctorId } : {};
  const doctors = await Doctor.find(query).sort({ createdAt: -1 }).lean<DoctorRow[]>();
  const rows = doctors.map((doctor) => ({
    id: String(doctor._id),
    name: `Dr. ${doctor.firstName} ${doctor.lastName}`,
    email: doctor.email,
    phone: doctor.phone,
    specialty: doctor.specialty,
    fee: doctor.consultationFee ? `NGN ${doctor.consultationFee.toLocaleString()}` : "Free",
  }));

  return (
    <ResourceManager
      title="Doctors"
      description="Manage clinic doctors and public doctor profiles."
      endpoint="/api/doctors"
      createLabel="Add Doctor"
      rows={rows}
      columns={[
        { key: "name", header: "Name", sortable: true },
        { key: "specialty", header: "Specialty" },
        { key: "email", header: "Email" },
        { key: "phone", header: "Phone" },
        { key: "fee", header: "Fee" },
      ]}
      fields={[
        { name: "firstName", label: "First Name", required: true },
        { name: "lastName", label: "Last Name", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "phone", label: "Phone", type: "tel", required: true },
        { name: "specialty", label: "Specialty", type: "select", options: MEDICAL_SPECIALTIES, required: true },
        { name: "consultationFee", label: "Consultation Fee", type: "number" },
      ]}
    />
  );
}
