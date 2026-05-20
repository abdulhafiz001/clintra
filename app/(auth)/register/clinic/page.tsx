import { ClinicRegistrationForm } from "@/components/auth/ClinicRegistrationForm";
import { RegistrationShell } from "@/components/shared/RegistrationShell";

export default function ClinicRegisterPage() {
  return (
    <RegistrationShell
      audience="clinic"
      eyebrow="Clinic registration"
      title="Create your clinic account"
      description="Complete the first details now. Email verification and onboarding continue after submission."
    >
      <ClinicRegistrationForm />
    </RegistrationShell>
  );
}
