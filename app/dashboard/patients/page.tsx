import { ResourceManager } from "@/components/dashboard/ResourceManager";
import { getTenantScope } from "@/lib/auth/scope";
import { Patient } from "@/models/Patient";

type PatientRow = {
  _id: object;
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  gender?: string;
};

export default async function PatientsPage() {
  const scope = await getTenantScope();
  const tenantId = scope.clinicId ?? scope.doctorId;
  const patients = tenantId ? await Patient.find({ clinicId: tenantId }).sort({ createdAt: -1 }).lean<PatientRow[]>() : [];
  const rows = patients.map((patient) => ({
    id: String(patient._id),
    name: `${patient.firstName} ${patient.lastName}`,
    phone: patient.phone,
    email: patient.email ?? "",
    gender: patient.gender ?? "",
  }));

  return (
    <ResourceManager
      title="Patients"
      description="Manage patient records for your clinic or solo practice."
      endpoint="/api/patients"
      createLabel="Add Patient"
      rows={rows}
      columns={[
        { key: "name", header: "Name", sortable: true },
        { key: "phone", header: "Phone" },
        { key: "email", header: "Email" },
        { key: "gender", header: "Gender" },
      ]}
      fields={[
        { name: "firstName", label: "First Name", required: true },
        { name: "lastName", label: "Last Name", required: true },
        { name: "phone", label: "Phone", type: "tel", required: true },
        { name: "email", label: "Email", type: "email" },
        { name: "gender", label: "Gender" },
        { name: "notes", label: "Notes", type: "textarea" },
      ]}
    />
  );
}
