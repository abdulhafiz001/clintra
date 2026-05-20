import { Stethoscope } from "lucide-react";
import { ResourceList } from "@/components/dashboard/ResourceList";
import { getTenantScope } from "@/lib/auth/scope";
import { Doctor } from "@/models/Doctor";

type DoctorRow = { _id: object; firstName: string; lastName: string; specialty: string; email: string; isActive?: boolean };

export default async function ClinicDoctorsPage() {
  const scope = await getTenantScope();
  const doctors = scope.clinicId
    ? await Doctor.find({ clinicId: scope.clinicId }).sort({ createdAt: -1 }).lean<DoctorRow[]>()
    : [];

  return (
    <ResourceList
      title="Doctors"
      description="Manage doctors in your clinic"
      items={doctors}
      emptyIcon={<Stethoscope className="size-8" />}
      emptyTitle="No doctors yet"
      emptyDescription="Use the doctors API or upcoming drawer form to invite your first doctor."
      renderItem={(doctor) => (
        <article key={String(doctor._id)} className="rounded-xl border border-border bg-white p-5 shadow-card">
          <h2 className="font-display text-xl font-bold text-navy">Dr. {doctor.firstName} {doctor.lastName}</h2>
          <p className="mt-1 text-sm text-muted">{doctor.specialty} · {doctor.email}</p>
          <span className="mt-3 inline-flex rounded-md bg-[#e7fbf7] px-3 py-1 text-xs font-bold text-navy">
            {doctor.isActive === false ? "Inactive" : "Active"}
          </span>
        </article>
      )}
    />
  );
}
