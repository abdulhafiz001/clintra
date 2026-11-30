import Image from "next/image";
import { Building2, Stethoscope } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { resolvePlanKeyForAudience } from "@/lib/plans";

type RegisterPageProps = { searchParams: Promise<{ planKey?: string }> };

function withPlanKey(base: string, planKey: string | undefined) {
  return planKey ? `${base}?planKey=${encodeURIComponent(planKey)}` : base;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const { planKey } = await searchParams;

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden rounded-3xl border border-border bg-white shadow-card lg:grid-cols-2">
        <div className="flex flex-col justify-between bg-navy p-6 text-white sm:p-8 lg:p-10">
          <div>
            <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={56} height={56} priority />
            <p className="mt-8 text-sm font-bold uppercase tracking-wide text-teal">Create account</p>
            <h1 className="mt-4 max-w-xl font-display text-4xl font-bold leading-tight sm:text-5xl">
              Choose the Clintra workspace that fits your practice.
            </h1>
            <p className="mt-5 max-w-lg leading-8 text-[#d9e4f2]">
              Clinics get a multi-doctor command centre. Solo doctors get a personal booking profile and schedule manager.
            </p>
          </div>
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/10 p-3">
            <Image
              className="h-64 w-full rounded-xl object-cover"
              src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900"
              alt="Clintra registration"
              width={900}
              height={600}
            />
          </div>
        </div>

        <div className="flex flex-col justify-center gap-5 p-5 sm:p-8 lg:p-12">
          <div className="mb-4">
            <p className="text-sm font-bold uppercase tracking-wide text-teal">Select account type</p>
            <h2 className="mt-3 font-display text-3xl font-bold text-navy">Start your 5-day free trial.</h2>
            <p className="mt-3 text-muted">No credit card required. You can complete onboarding after email verification.</p>
          </div>
          <article className="rounded-2xl border border-teal bg-[#f4fffc] p-6 shadow-card">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-teal p-3 text-navy">
                <Building2 className="size-8" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-navy">Register Your Clinic</h3>
                <p className="mt-2 text-sm leading-6 text-muted">For clinics with multiple doctors, front desk staff, services, and patient records.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-2 text-sm text-navy sm:grid-cols-3">
              {["Multi-doctor dashboard", "Clinic landing page", "Staff workflows"].map((item) => (
                <span key={item} className="rounded-lg bg-white px-3 py-2 text-center font-semibold">
                  {item}
                </span>
              ))}
            </div>
            <ButtonLink className="mt-6 w-full" href={withPlanKey("/register/clinic", resolvePlanKeyForAudience(planKey, "clinic"))}>
              Continue as Clinic
            </ButtonLink>
          </article>
          <article className="rounded-2xl border border-border bg-white p-6 shadow-card">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-[#e8f2ff] p-3 text-blue">
                <Stethoscope className="size-8" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-navy">Register as Solo Doctor</h3>
                <p className="mt-2 text-sm leading-6 text-muted">For independent doctors who need a professional booking page and availability tools.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-2 text-sm text-navy sm:grid-cols-3">
              {["Doctor profile", "Personal bookings", "Availability control"].map((item) => (
                <span key={item} className="rounded-lg bg-background px-3 py-2 text-center font-semibold">
                  {item}
                </span>
              ))}
            </div>
            <ButtonLink className="mt-6 w-full" href={withPlanKey("/register/doctor", resolvePlanKeyForAudience(planKey, "solo"))} variant="secondary">
              Continue as Doctor
            </ButtonLink>
          </article>
        </div>
      </section>
    </main>
  );
}
