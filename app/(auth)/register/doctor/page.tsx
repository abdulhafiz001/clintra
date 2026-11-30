import { DoctorRegistrationForm } from "@/components/auth/DoctorRegistrationForm";
import { RegistrationShell } from "@/components/shared/RegistrationShell";
import { resolvePlanKeyForAudience } from "@/lib/plans";

type DoctorRegisterPageProps = { searchParams: Promise<{ planKey?: string }> };

export default async function DoctorRegisterPage({ searchParams }: DoctorRegisterPageProps) {
  const { planKey } = await searchParams;

  return (
    <RegistrationShell
      audience="doctor"
      eyebrow="Solo doctor registration"
      title="Create your doctor profile"
      description="Set up your personal account and continue to onboarding after email verification."
    >
      <DoctorRegistrationForm selectedPlanKey={resolvePlanKeyForAudience(planKey, "solo")} />
    </RegistrationShell>
  );
}
