import { Building2 } from "lucide-react";
import { ClinicOnboardingForm } from "@/components/onboarding/ClinicOnboardingForm";
import { getSessionOrRedirect } from "@/lib/auth/scope";

export default async function ClinicOnboardingPage() {
  await getSessionOrRedirect();

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <section className="mx-auto w-full max-w-3xl text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#e7fbf7] text-teal">
          <Building2 className="size-8" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-navy">Welcome to Clintra</h1>
        <p className="mt-3 leading-7 text-muted">
          Add your clinic details, services, and working hours before accepting bookings.
        </p>
        <div className="mt-8">
          <ClinicOnboardingForm />
        </div>
      </section>
    </main>
  );
}
