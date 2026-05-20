import Image from "next/image";
import {
  Building2,
  CheckCircle,
  MapPin,
  Rocket,
  Settings,
  Star,
  UserCheck,
} from "lucide-react";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { PricingCards } from "@/components/landing/PricingCards";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { MARKETING_FEATURES } from "@/lib/constants";

const steps = [
  { title: "Register & Verify", icon: UserCheck },
  { title: "Set Up Your Profile", icon: Settings },
  { title: "Go Live & Accept Bookings", icon: Rocket },
];

const testimonials = [
  {
    name: "Dr. Amara Okonkwo",
    role: "Founder, Riverside Family Clinic",
    quote: "Clintra gave our clinic a polished online presence and reduced booking calls within one week.",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=160",
  },
  {
    name: "Dr. Tunde Adebayo",
    role: "Cardiologist, Lagos",
    quote: "My solo practice looks more professional, and patients can book without waiting for WhatsApp replies.",
    image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=160",
  },
  {
    name: "Nurse Halima Bello",
    role: "Operations Lead, Abuja Care Centre",
    quote: "The dashboard is simple for staff and gives management the visibility we were missing.",
    image: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=160",
  },
];

const faqs = [
  "Do I need a website before using Clintra?",
  "Can solo doctors use Clintra without a clinic?",
  "Does Clintra support Nigerian phone numbers?",
  "Can patients book without creating an account?",
  "How does the 5-day trial work?",
  "Is Paystack supported for subscriptions?",
  "Can I disable online bookings later?",
  "Will each clinic get a public landing page?",
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="bg-navy text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
            <div>
              <p className="mb-4 inline-flex rounded-md bg-white/10 px-3 py-1 text-sm font-semibold text-[#b8e8df]">
                Care. Connect. Clintra.
              </p>
              <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">
                The Smartest Way to Run Your Clinic in Nigeria
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-[#d9e4f2]">
                Give your clinic a professional online presence, manage appointments, and let patients book from one place.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/register/clinic">Register Your Clinic</ButtonLink>
                <ButtonLink className="border-white text-white hover:bg-white/10" href="/register/doctor" variant="outline">
                  I&apos;m a Solo Doctor
                </ButtonLink>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {["500+ Clinics", "10,000+ Appointments", "4.9 Rating"].map((stat) => (
                  <span key={stat} className="rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold">
                    {stat}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative">
              <Image
                className="aspect-[4/3] rounded-2xl object-cover shadow-card"
                src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900"
                alt="A modern medical team in a clinic"
                width={900}
                height={675}
                priority
              />
            </div>
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-teal">How it works</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy">Go from offline bookings to a live digital clinic.</h2>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article key={step.title} className="rounded-xl border border-border bg-white p-6 shadow-card">
                    <span className="font-display text-5xl font-bold text-teal">0{index + 1}</span>
                    <Icon className="mt-6 size-8 text-navy" />
                    <h3 className="mt-4 font-display text-xl font-bold text-navy">{step.title}</h3>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-background py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-wide text-teal">Features</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy">Everything a modern Nigerian practice needs.</h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {MARKETING_FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.title} className="rounded-xl border border-border bg-white p-6 shadow-card">
                    <Icon className="size-8 text-teal" />
                    <h3 className="mt-5 font-display text-xl font-bold text-navy">{feature.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-muted">{feature.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <article className="rounded-2xl bg-navy p-8 text-white">
              <Building2 className="size-10 text-teal" />
              <h2 className="mt-6 font-display text-3xl font-bold">For Clinics</h2>
              <ul className="mt-6 space-y-3 text-[#d9e4f2]">
                {["Manage doctors and staff", "Centralize patient records", "Publish a beautiful clinic page"].map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckCircle className="mt-1 size-4 text-teal" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article className="rounded-2xl border border-border bg-white p-8 shadow-card">
              <UserCheck className="size-10 text-blue" />
              <h2 className="mt-6 font-display text-3xl font-bold text-navy">For Solo Doctors</h2>
              <ul className="mt-6 space-y-3 text-muted">
                {["Launch your doctor page", "Control availability", "Let patients book directly"].map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckCircle className="mt-1 size-4 text-teal" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className="bg-background py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-teal">Public page preview</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy">Your clinic gets a beautiful public page instantly.</h2>
              <p className="mt-4 text-muted">Show services, doctors, hours, location, and a booking widget on one polished page.</p>
              <ButtonLink className="mt-6" href="/clinic/demo-clinic-lagos">
                See a live example
              </ButtonLink>
            </div>
            <div className="rounded-2xl border border-border bg-white p-4 shadow-card">
              <Image
                className="h-72 w-full rounded-xl object-cover"
                src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=900"
                alt="Clinic room preview"
                width={900}
                height={520}
              />
              <div className="p-5">
                <p className="flex items-center gap-2 text-sm text-muted">
                  <MapPin className="size-4 text-teal" />
                  Victoria Island, Lagos
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-navy">Riverside Family Clinic</h3>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-teal">Pricing</p>
                <h2 className="mt-3 font-display text-3xl font-bold text-navy">Start with a 5-day free trial.</h2>
              </div>
              <span className="rounded-full bg-[#e7fbf7] px-4 py-2 text-sm font-semibold text-navy">Yearly solo plan includes 2 months free</span>
            </div>
            <PricingCards />
          </div>
        </section>

        <section className="bg-background py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-bold text-navy">Trusted by healthcare teams.</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonials.map((item) => (
                <article key={item.name} className="rounded-xl border border-border bg-white p-6 shadow-card">
                  <div className="flex gap-1 text-[#f59e0b]">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star key={index} className="size-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-5 text-sm leading-6 text-muted">&quot;{item.quote}&quot;</p>
                  <div className="mt-6 flex items-center gap-3">
                    <Image className="size-11 rounded-full object-cover" src={item.image} alt={item.name} width={44} height={44} />
                    <div>
                      <p className="font-semibold text-navy">{item.name}</p>
                      <p className="text-xs text-muted">{item.role}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase tracking-wide text-teal">FAQ</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-navy">Common questions</h2>
            </div>
            <Accordion className="w-full space-y-3" defaultValue={[]}>
              {faqs.map((question, index) => (
                <AccordionItem key={question} value={`item-${index}`} className="rounded-xl border border-border bg-white px-4 shadow-card">
                  <AccordionTrigger className="text-left font-semibold text-navy hover:no-underline">
                    {question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted text-sm leading-6">
                    Yes. Clintra is built to help Nigerian clinics and solo doctors manage bookings, visibility, and daily
                    operations from one platform.
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="bg-navy px-4 py-16 text-center text-white sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold">Start Your Free 5-Day Trial Today</h2>
          <p className="mt-3 text-[#d9e4f2]">No credit card required. Cancel anytime.</p>
          <ButtonLink className="mt-8" href="/register">
            Start Free Trial
          </ButtonLink>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
