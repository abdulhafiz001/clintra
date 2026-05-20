import { Stethoscope } from "lucide-react";
import { DoctorOnboardingForm } from "@/components/onboarding/DoctorOnboardingForm";
import { getSessionOrRedirect } from "@/lib/auth/scope";

export default async function DoctorOnboardingPage() {
  await getSessionOrRedirect();

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <section className="mx-auto w-full max-w-3xl text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#e7fbf7] text-teal">
          <Stethoscope className="size-8" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-navy">Welcome to Clintra, Doctor</h1>
        <p className="mt-3 leading-7 text-muted">
          Complete the essentials patients need before your public booking page goes live.
        </p>
        <div className="mt-8">
          <DoctorOnboardingForm />
        </div>
      </section>
    </main>
  );
}
