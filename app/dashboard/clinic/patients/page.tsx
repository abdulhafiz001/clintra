import { ClinicPatientsManager } from "@/components/dashboard/ClinicPatientsManager";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Patient } from "@/models/Patient";

type PatientRow = { _id: object; firstName: string; lastName: string; phone: string; email?: string };

export default async function ClinicPatientsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const patients = scope.clinicId
    ? await Patient.find({ clinicId: scope.clinicId }).sort({ createdAt: -1 }).lean<PatientRow[]>()
    : [];

  return (
    <ClinicPatientsManager
      initialPatients={JSON.parse(JSON.stringify(patients.map((p) => ({ ...p, _id: String(p._id) }))))}
    />
  );
}
