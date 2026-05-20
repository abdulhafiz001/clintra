import { Users } from "lucide-react";
import { ResourceList } from "@/components/dashboard/ResourceList";
import { getTenantScope } from "@/lib/auth/scope";
import { Patient } from "@/models/Patient";

type PatientRow = { _id: object; firstName: string; lastName: string; phone: string; email?: string };

export default async function ClinicPatientsPage() {
  const scope = await getTenantScope();
  const patients = scope.clinicId
    ? await Patient.find({ clinicId: scope.clinicId }).sort({ createdAt: -1 }).lean<PatientRow[]>()
    : [];

  return (
    <ResourceList
      title="Patients"
      description="Patient records"
      items={patients}
      emptyIcon={<Users className="size-8" />}
      emptyTitle="No patients yet"
      emptyDescription="Patients will appear here after bookings or manual creation."
      renderItem={(patient) => (
        <article key={String(patient._id)} className="rounded-xl border border-border bg-white p-5 shadow-card">
          <h2 className="font-display text-xl font-bold text-navy">{patient.firstName} {patient.lastName}</h2>
          <p className="mt-1 text-sm text-muted">{patient.phone}{patient.email ? ` · ${patient.email}` : ""}</p>
        </article>
      )}
    />
  );
}
