import { DoctorBillingPanel } from "@/components/dashboard/DoctorBillingPanel";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";

export default async function DoctorBillingPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const doctor = scope.doctorId
    ? await Doctor.findById(scope.doctorId)
        .select("firstName lastName subscriptionPlan subscriptionStatus trialEndDate")
        .lean()
    : null;

  return (
    <DoctorBillingPanel
      snapshot={
        doctor
          ? {
              firstName: doctor.firstName,
              lastName: doctor.lastName,
              subscriptionPlan: doctor.subscriptionPlan ?? "trial",
              subscriptionStatus: doctor.subscriptionStatus ?? "trial",
              trialEndDate: doctor.trialEndDate ? new Date(doctor.trialEndDate).toISOString() : null,
            }
          : null
      }
    />
  );
}
