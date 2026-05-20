import { DoctorRegistrationForm } from "@/components/auth/DoctorRegistrationForm";
import { RegistrationShell } from "@/components/shared/RegistrationShell";

export default function DoctorRegisterPage() {
  return (
    <RegistrationShell
      audience="doctor"
      eyebrow="Solo doctor registration"
      title="Create your doctor profile"
      description="Set up your personal account and continue to onboarding after email verification."
    >
      <DoctorRegistrationForm />
    </RegistrationShell>
  );
}
