import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type RegistrationShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  audience?: "clinic" | "doctor";
  children: ReactNode;
};

const audienceCopy = {
  clinic: {
    label: "Clinic Command Centre",
    image: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900",
    points: [
      "Multi-doctor schedules & roster management",
      "Comprehensive patient medical records",
      "Public booking page & automated reminders",
      "Billing, invoicing, & service item control",
    ],
  },
  doctor: {
    label: "Independent Doctor Workspace",
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=900",
    points: [
      "Personal public profile & booking widget",
      "Smart availability rules & exceptions",
      "Patient database with quick histories",
      "AI-assisted clinical note templates",
    ],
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
    <main className="bg-[#f8fafc] min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <section className="border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.04)] mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-7xl overflow-hidden rounded-[2.5rem] border bg-white lg:grid-cols-[0.92fr_1.08fr]">
        
        {/* Left Split Sidebar */}
        <aside className="bg-[#0f172a] relative hidden flex-col justify-between p-10 text-white lg:flex overflow-hidden">
          
          {/* Logo and Nav */}
          <div className="z-10">
            <Link className="flex items-center gap-3.5 group" href="/">
              <div className="bg-white/10 rounded-2xl p-2.5 transition-all duration-300 group-hover:scale-105 group-hover:bg-white/15">
                <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={40} height={40} />
              </div>
              <div>
                <p className="font-display text-xl font-bold tracking-tight">Clintra</p>
                <p className="text-[10px] font-bold text-[#00c9a7]">Care. Connect. Clintra.</p>
              </div>
            </Link>

            {/* Main Welcome Copy */}
            <div className="mt-14">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1a6fd4]/20 border border-[#1a6fd4]/30 px-3.5 py-1 text-xs font-semibold text-[#60a5fa] transition-all hover:bg-[#1a6fd4]/30">
                {copy.label}
              </span>
              <h2 className="font-display mt-6 max-w-md text-4xl leading-tight font-extrabold tracking-tight text-slate-100">
                Build a trusted digital platform for your practice.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                Setup your account credentials, verify your email, and complete quick onboarding to open your interactive workspace and patient scheduler.
              </p>
            </div>

            {/* Value Points */}
            <div className="mt-10 space-y-4">
              {copy.points.map((point) => (
                <div key={point} className="flex items-start gap-3 text-sm text-slate-300 transition-all hover:translate-x-0.5">
                  <CheckCircle2 className="text-[#00c9a7] size-5 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Premium Image Card (Clean and Modern) */}
          <div className="z-10 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-3 transition-all duration-300 hover:border-[#00c9a7]/30">
            <div className="relative overflow-hidden rounded-2xl">
              <Image
                className="h-52 w-full rounded-2xl object-cover transition-transform duration-500 hover:scale-102"
                src={copy.image}
                alt="Clintra healthcare workspace"
                width={800}
                height={400}
                priority
              />
              <div className="absolute bottom-3 left-3 right-3 bg-slate-950/85 backdrop-blur-md rounded-xl p-3 border border-slate-800 flex items-center gap-2">
                <ShieldCheck className="text-[#00c9a7] size-4.5" />
                <span className="text-[11px] font-semibold text-slate-300">Trusted by 200+ medical professionals</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Form Container */}
        <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 bg-[#ffffff]">
          
          {/* Mobile Header */}
          <div className="mb-8 flex items-center justify-between gap-4 lg:hidden">
            <Link className="flex items-center gap-2.5 group" href="/">
              <div className="bg-[#0f172a] rounded-xl p-1.5">
                <Image src="/images/clintra-logo-no-bg.png" alt="Clintra logo" width={28} height={22} style={{ height: "auto" }} />
              </div>
              <span className="font-display text-navy text-lg font-bold tracking-tight">Clintra</span>
            </Link>
            <Link className="inline-flex items-center gap-1 text-[#1a6fd4] text-xs font-semibold bg-[#1a6fd4]/5 px-2.5 py-1.5 rounded-full hover:bg-[#1a6fd4]/10 transition-colors" href="/register">
              <ChevronLeft className="size-3.5" /> Back
            </Link>
          </div>

          {/* Back to Account Selection Link */}
          <div className="mx-auto w-full max-w-2xl">
            <Link 
              className="hidden lg:inline-flex items-center gap-1 text-[#1a6fd4] hover:text-[#2563eb] text-sm font-bold transition-all hover:translate-x-[-2px] group" 
              href="/register"
            >
              <ChevronLeft className="size-4" />
              Back to account type
            </Link>

            {/* Inner Content Card (Frameless & Super Clean) */}
            <div className="mt-6">
              <div className="mb-8">
                <span className="inline-flex rounded-full bg-[#00c9a7]/10 text-[#00a893] px-3 py-1 text-[11px] font-bold tracking-wider uppercase mb-3">
                  {eyebrow}
                </span>
                <h1 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{description}</p>
              </div>

              {/* Form Content */}
              <div className="animate-[slideIn_0.3s_ease-out]">
                {children}
              </div>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
