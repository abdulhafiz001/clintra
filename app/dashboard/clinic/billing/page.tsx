import { ClinicBillingPanel } from "@/components/dashboard/ClinicBillingPanel";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";

export default async function ClinicBillingPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const clinic = scope.clinicId
    ? await Clinic.findById(scope.clinicId)
        .select("name subscriptionPlan subscriptionStatus trialEndDate")
        .lean()
    : null;

  return (
    <ClinicBillingPanel
      snapshot={
        clinic
          ? {
              name: clinic.name,
              subscriptionPlan: clinic.subscriptionPlan ?? "trial",
              subscriptionStatus: clinic.subscriptionStatus ?? "trial",
              trialEndDate: clinic.trialEndDate ? new Date(clinic.trialEndDate).toISOString() : null,
            }
          : null
      }
    />
  );
}
