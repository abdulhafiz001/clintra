import { ClinicRegistrationForm } from "@/components/auth/ClinicRegistrationForm";
import { RegistrationShell } from "@/components/shared/RegistrationShell";
import { resolvePlanKeyForAudience } from "@/lib/plans";

type ClinicRegisterPageProps = { searchParams: Promise<{ planKey?: string }> };

export default async function ClinicRegisterPage({ searchParams }: ClinicRegisterPageProps) {
  const { planKey } = await searchParams;

  return (
    <RegistrationShell
      audience="clinic"
      eyebrow="Clinic registration"
      title="Create your clinic account"
      description="Complete the first details now. Email verification and onboarding continue after submission."
    >
      <ClinicRegistrationForm selectedPlanKey={resolvePlanKeyForAudience(planKey, "clinic")} />
    </RegistrationShell>
  );
}
