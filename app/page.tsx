import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  Rocket,
  Settings,
  Sparkles,
  Star,
  Stethoscope,
  UserCheck,
} from "lucide-react";
import { ClinicPreviewMock } from "@/components/landing/ClinicPreviewMock";
import { PricingCards } from "@/components/landing/PricingCards";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BLOG_POSTS } from "@/lib/content/blog";
import { MARKETING_FEATURES } from "@/lib/constants";

const steps = [
  {
    title: "Create your profile",
    description: "Set up your clinic or solo practice in minutes with guided onboarding.",
    icon: UserCheck,
  },
  {
    title: "Configure services",
    description: "Add your services, doctors, hours, and what patients can book online.",
    icon: Settings,
  },
  {
    title: "Go live & accept bookings",
    description: "Share your page and start receiving appointment requests right away.",
    icon: Rocket,
  },
];

const testimonials = [
  {
    name: "Dr. Amara Okonkwo",
    role: "Founder, Riverside Family Clinic",
    quote: "Clintra gave our clinic a polished online presence and reduced booking calls within one week.",
    initials: "AO",
  },
  {
    name: "Dr. Tunde Adebayo",
    role: "Cardiologist, Lagos",
    quote: "My solo practice looks more professional, and patients can book without waiting for WhatsApp replies.",
    initials: "TA",
  },
  {
    name: "Nurse Halima Bello",
    role: "Operations Lead, Abuja Care Centre",
    quote: "The dashboard is simple for staff and gives management the visibility we were missing.",
    initials: "HB",
  },
];

const faqs = [
  {
    q: "Do I need a website before using Clintra?",
    a: "No. Clintra gives you a professional public page the moment you finish setup — no separate website needed.",
  },
  {
    q: "Can solo doctors use Clintra without a clinic?",
    a: "Yes. Solo doctors get their own booking page, calendar, and patient records without needing a clinic account.",
  },
  {
    q: "Does Clintra support Nigerian phone numbers?",
    a: "Absolutely. Phone numbers, SMS reminders, and Paystack billing are all built for Nigerian practices.",
  },
  {
    q: "Can patients book without creating an account?",
    a: "Yes. Patients fill in their details at booking time — no sign-up required on their end.",
  },
  {
    q: "How does the 5-day trial work?",
    a: "You get full access for five days. No card required upfront. Choose a plan only when you're ready.",
  },
  {
    q: "Will each clinic get a public landing page?",
    a: "Every clinic and solo doctor gets a shareable public page with services, team info, and online booking.",
  },
];

export default function Home() {
  console.log("[LandingPage] Rendering home page");

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8fafc]">
      <SiteHeader />

      <main>
        {/* ── Hero (no image) ── */}
        <section className="relative overflow-hidden border-b border-slate-100 bg-white">
          <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#00c9a7]/5" />
          <div className="pointer-events-none absolute -bottom-20 -left-20 size-64 rounded-full bg-[#1a6fd4]/5" />

          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-3xl text-center">
              <Badge
                variant="outline"
                className="animate-fade-in-up mb-5 border-[#00c9a7]/30 bg-[#00c9a7]/5 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#00a893]"
              >
                Built for Nigerian healthcare
              </Badge>

              <h1 className="animate-fade-in-up landing-delay-1 font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-[#1a2b5f] sm:text-5xl lg:text-6xl">
                The smartest way to run your clinic online
              </h1>

              <p className="animate-fade-in-up landing-delay-2 mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-500 sm:mt-6 sm:text-lg">
                Give your practice a professional presence, manage appointments, and let patients book from one
                beautiful page — no technical setup required.
              </p>

              <div className="animate-fade-in-up landing-delay-3 mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:justify-center">
                <ButtonLink
                  href="/register/clinic"
                  className="group h-12 w-full gap-2 rounded-2xl bg-[#1a6fd4] px-7 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:scale-[1.02] hover:bg-[#155bb5] active:scale-[0.98] sm:w-auto"
                >
                  Register your clinic
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </ButtonLink>
                <ButtonLink
                  href="/register/doctor"
                  variant="outline"
                  className="h-12 w-full rounded-2xl border-slate-200 px-7 text-sm font-bold text-[#1a2b5f] transition-all duration-200 hover:scale-[1.02] hover:border-[#00c9a7]/40 hover:bg-[#00c9a7]/5 active:scale-[0.98] sm:w-auto"
                >
                  I&apos;m a solo doctor
                </ButtonLink>
              </div>

              <p className="animate-fade-in-up landing-delay-4 mt-4 text-xs font-semibold text-slate-400">
                5-day free access · No card required · Cancel anytime
              </p>
            </div>
          </div>
        </section>

        {/* ── How it works ── */}
        <section className="bg-white py-12 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#00a893]">How it works</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#1a2b5f] sm:text-4xl">
                Go live in three simple steps
              </h2>
              <p className="mt-3 text-sm text-slate-500">
                From sign-up to your first booking — most teams are live within a day.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Card
                    key={step.title}
                    className="group rounded-3xl border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#00c9a7]/30 hover:shadow-[0_12px_32px_rgba(26,43,95,0.06)]"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-4xl font-extrabold text-[#00c9a7]/30">
                          0{index + 1}
                        </span>
                        <div className="rounded-2xl bg-[#00c9a7]/10 p-3 text-[#00c9a7] transition-transform duration-300 group-hover:scale-110">
                          <Icon className="size-5" />
                        </div>
                      </div>
                      <CardTitle className="font-display text-lg font-extrabold text-[#1a2b5f]">
                        {step.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm leading-relaxed">{step.description}</CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="border-y border-slate-100 bg-[#f8fafc] py-12 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#00a893]">Features</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#1a2b5f] sm:text-4xl">
                Everything a modern practice needs
              </h2>
              <p className="mt-3 text-sm text-slate-500">
                Booking, patient records, public pages, and analytics — all in one place.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MARKETING_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={feature.title}
                    className="group rounded-2xl border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1a6fd4]/20 hover:shadow-md"
                  >
                    <CardHeader className="pb-2">
                      <div className="mb-3 inline-flex rounded-xl bg-[#1a6fd4]/10 p-2.5 text-[#1a6fd4] transition-transform duration-300 group-hover:scale-110">
                        <Icon className="size-5" />
                      </div>
                      <CardTitle className="font-display text-base font-extrabold text-[#1a2b5f]">
                        {feature.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm leading-relaxed">{feature.description}</CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── For clinics / solo doctors ── */}
        <section className="bg-white py-12 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <Card className="rounded-3xl border-[#1a2b5f]/10 bg-[#1a2b5f] text-white shadow-[0_16px_40px_rgba(26,43,95,0.15)]">
              <CardHeader>
                <div className="inline-flex rounded-2xl bg-[#00c9a7]/15 p-3 text-[#00c9a7]">
                  <Building2 className="size-6" />
                </div>
                <CardTitle className="mt-4 font-display text-2xl font-extrabold text-white">For clinics</CardTitle>
                <CardDescription className="text-slate-300">
                  Manage your whole team from one dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {["Manage doctors and staff", "Centralize patient records", "Publish a beautiful clinic page"].map(
                  (item) => (
                    <div key={item} className="flex items-center gap-2.5 text-sm text-slate-200">
                      <CheckCircle2 className="size-4 shrink-0 text-[#00c9a7]" />
                      {item}
                    </div>
                  ),
                )}
                <ButtonLink
                  href="/register/clinic"
                  className="mt-4 h-11 rounded-xl bg-[#00c9a7] text-sm font-bold text-[#1a2b5f] hover:bg-[#00b395]"
                >
                  Start as a clinic
                </ButtonLink>
              </CardContent>
            </Card>

            <Card className="rounded-3xl border-slate-100 shadow-sm transition-all duration-300 hover:border-[#00c9a7]/30 hover:shadow-md">
              <CardHeader>
                <div className="inline-flex rounded-2xl bg-[#1a6fd4]/10 p-3 text-[#1a6fd4]">
                  <Stethoscope className="size-6" />
                </div>
                <CardTitle className="mt-4 font-display text-2xl font-extrabold text-[#1a2b5f]">
                  For solo doctors
                </CardTitle>
                <CardDescription>Your own practice, your own booking page.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {["Launch your doctor page", "Control your availability", "Let patients book directly"].map((item) => (
                  <div key={item} className="flex items-center gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="size-4 shrink-0 text-[#00c9a7]" />
                    {item}
                  </div>
                ))}
                <ButtonLink
                  href="/register/doctor"
                  variant="outline"
                  className="mt-4 h-11 rounded-xl border-slate-200 text-sm font-bold text-[#1a2b5f] hover:border-[#1a6fd4]/30 hover:bg-[#1a6fd4]/5"
                >
                  Start as a doctor
                </ButtonLink>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* ── Public page preview (no image — UI mock) ── */}
        <section className="border-y border-slate-100 bg-[#f8fafc] py-12 sm:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#00a893]">Public page</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#1a2b5f] sm:text-4xl">
                Your clinic gets a beautiful page instantly
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-500">
                Show your services, doctors, location, and a booking widget on one polished page patients can trust.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Services with pricing shown upfront",
                  "Doctor profiles patients can browse",
                  "One-tap online booking drawer",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm font-semibold text-slate-600">
                    <CheckCircle2 className="size-4 shrink-0 text-[#00c9a7]" />
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink
                href="/clinic/demo-clinic-lagos"
                className="mt-6 h-11 w-full gap-2 rounded-xl bg-[#1a6fd4] text-sm font-bold text-white hover:bg-[#155bb5] sm:mt-8 sm:w-auto"
              >
                See a live example
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>

            <ClinicPreviewMock />
          </div>
        </section>

        {/* ── Pricing ── */}
        <section className="bg-white py-12 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#00a893]">Pricing</p>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-[#1a2b5f] sm:text-4xl">
                  Simple plans, start free
                </h2>
                <p className="mt-2 text-sm text-slate-500">5-day free access on every plan. No card required.</p>
              </div>
              <Badge
                variant="outline"
                className="w-fit border-[#00c9a7]/30 bg-[#00c9a7]/5 px-4 py-1.5 text-xs font-bold text-[#00a893]"
              >
                Yearly solo plan includes 2 months free
              </Badge>
            </div>
            <PricingCards />
          </div>
        </section>

        {/* ── Testimonials ── */}
        <section className="border-y border-slate-100 bg-[#f8fafc] py-12 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#00a893]">Testimonials</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#1a2b5f] sm:text-4xl">
                Trusted by healthcare teams
              </h2>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonials.map((item) => (
                <Card
                  key={item.name}
                  className="rounded-3xl border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <CardContent className="p-6">
                    <div className="flex gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="size-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-slate-600">&ldquo;{item.quote}&rdquo;</p>
                    <Separator className="my-5" />
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 items-center justify-center rounded-full bg-[#1a6fd4]/10 text-xs font-extrabold text-[#1a6fd4]">
                        {item.initials}
                      </div>
                      <div>
                        <p className="text-sm font-extrabold text-[#1a2b5f]">{item.name}</p>
                        <p className="text-xs text-slate-400">{item.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section className="bg-white py-12 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:gap-10 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#00a893]">FAQ</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-[#1a2b5f] sm:text-4xl">
                Common questions
              </h2>
              <p className="mt-3 text-sm text-slate-500">
                Everything you need to know before getting started.
              </p>
              <ButtonLink
                href="/contact"
                variant="outline"
                className="mt-6 h-11 w-full rounded-xl border-slate-200 text-sm font-bold sm:w-auto"
              >
                Still have questions? Contact us
              </ButtonLink>
            </div>

            <Accordion className="w-full space-y-2">
              {faqs.map((item, index) => (
                <AccordionItem
                  key={item.q}
                  value={`faq-${index}`}
                  className="rounded-2xl border border-slate-100 bg-[#f8fafc] px-4 shadow-sm transition-colors data-[state=open]:border-[#00c9a7]/30 data-[state=open]:bg-white"
                >
                  <AccordionTrigger className="text-left text-sm font-extrabold text-[#1a2b5f] hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-slate-500">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* ── From the blog ── */}
        <section className="border-t border-slate-100 bg-[#f8fafc] py-12 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#00a893]">Practice notes</p>
                <h2 className="mt-3 font-display text-2xl font-extrabold text-[#1a2b5f] sm:text-4xl">
                  Ideas for a cleaner practice
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                  Short, practical notes on bookings, reminders, and keeping patient data tidy.
                </p>
              </div>
              <Link
                href="/blog"
                className="group inline-flex w-fit items-center gap-1.5 text-sm font-bold text-[#1a6fd4] transition-colors hover:text-[#155bb5]"
              >
                Read all articles
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {BLOG_POSTS.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="group rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00c9a7]/30 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-wide text-[#00a893]">
                    <span>{post.category}</span>
                    <span className="flex items-center gap-1 font-semibold normal-case tracking-normal text-slate-400">
                      <CalendarDays className="size-3.5" /> {post.publishedAt}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-[#1a2b5f] group-hover:text-[#1a6fd4]">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{post.excerpt}</p>
                  <p className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#1a6fd4]">
                    {post.readingMinutes} min read
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="bg-[#1a2b5f] px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
          <div className="mx-auto max-w-2xl animate-fade-in-up">
            <Sparkles className="mx-auto size-8 text-[#00c9a7]" />
            <h2 className="mt-4 font-display text-2xl font-extrabold text-white sm:text-4xl">
              Ready to modernise your practice?
            </h2>
            <p className="mt-3 text-sm text-slate-300">
              Join hundreds of Nigerian clinics and doctors already using Clintra.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink
                href="/register"
                className="group h-12 w-full gap-2 rounded-2xl bg-[#00c9a7] px-8 text-sm font-bold text-[#1a2b5f] transition-all duration-200 hover:scale-[1.02] hover:bg-[#00b395] active:scale-[0.98] sm:w-auto"
              >
                Get started free
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </ButtonLink>
              <Link
                href="/pricing"
                className="text-sm font-bold text-slate-300 transition-colors hover:text-white"
              >
                View pricing →
              </Link>
            </div>
            <p className="mt-4 text-xs font-semibold text-slate-400">5-day free access · No card required</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
