import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type RegistrationShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  audience?: "clinic" | "doctor";
  children: ReactNode;
};

const audienceCopy = {
  clinic: {
    label: "Clinic workspace",
    image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900",
    points: ["Professional clinic landing page", "Multi-doctor scheduling", "Patient and appointment records"],
  },
  doctor: {
    label: "Doctor profile",
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=900",
    points: ["Personal booking page", "Flexible availability setup", "Patient reminders and confirmations"],
  },
};

export function RegistrationShell({
  eyebrow,
  title,
  description,
  audience = "clinic",
  children,
}: RegistrationShellProps) {
  const copy = audienceCopy[audience];

  return (
    <main className="bg-background min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <section className="border-border shadow-card mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden rounded-3xl border bg-white lg:grid-cols-[0.92fr_1.08fr]">
        <aside className="bg-navy relative hidden flex-col justify-between p-8 text-white lg:flex">
          <div>
            <Link className="flex items-center gap-3" href="/">
              <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={48} height={48} />
              <div>
                <p className="font-display text-xl font-bold">Clintra</p>
                <p className="text-sm text-[#b8e8df]">Care. Connect. Clintra.</p>
              </div>
            </Link>
            <div className="mt-14">
              <p className="rounded-md bg-white/10 px-3 py-1 text-sm font-semibold text-[#b8e8df]">
                {copy.label}
              </p>
              <h2 className="font-display mt-5 max-w-md text-4xl leading-tight font-bold">
                Launch a trusted digital front desk for your practice.
              </h2>
              <p className="mt-5 max-w-md leading-7 text-[#d9e4f2]">
                Start with account setup, verify your email, then complete onboarding to publish your booking page.
              </p>
            </div>
            <div className="mt-8 grid gap-3">
              {copy.points.map((point) => (
                <p key={point} className="flex items-center gap-3 text-sm text-[#d9e4f2]">
                  <CheckCircle className="text-primary size-5" />
                  {point}
                </p>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/10 p-3">
            <Image
              className="h-56 w-full rounded-xl object-cover"
              src={copy.image}
              alt="Clintra healthcare onboarding"
              width={900}
              height={560}
            />
          </div>
        </aside>

        <div className="flex flex-col justify-center px-5 py-8 sm:px-8 lg:px-12">
          <div className="mb-8 flex items-center justify-between gap-4 lg:hidden">
            <Link className="flex items-center gap-3" href="/">
              <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={42} height={42} />
              <span className="font-display text-navy text-lg font-bold">Clintra</span>
            </Link>
            <Link className="text-primary text-sm font-semibold" href="/register">
              Back
            </Link>
          </div>
          <div className="mx-auto w-full max-w-3xl">
            <Link className="text-primary hidden text-sm font-semibold lg:inline-flex" href="/register">
              Back to account type
            </Link>
            <Card className="border-border shadow-card mt-5">
              <CardHeader>
                <p className="text-primary text-sm font-bold tracking-wide uppercase">{eyebrow}</p>
                <CardTitle className="font-display text-navy text-2xl lg:text-3xl">{title}</CardTitle>
                <CardDescription className="text-base">{description}</CardDescription>
              </CardHeader>
              <CardContent>{children}</CardContent>
            </Card>
          </div>
        </div>
      </section>
    </main>
  );
}
