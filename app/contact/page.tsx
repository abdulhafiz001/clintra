import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/landing/ContactForm";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <section>
          <p className="text-sm font-bold uppercase tracking-wide text-teal">Contact</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-navy">Let&apos;s help your practice go live.</h1>
          <p className="mt-5 leading-8 text-muted">
            Talk to the Clintra team about onboarding, pricing, partnerships, and product support.
          </p>
          <div className="mt-8 grid gap-4 text-sm text-navy">
            <p className="flex items-center gap-3">
              <Mail className="size-5 text-teal" /> hello@clintra.com
            </p>
            <p className="flex items-center gap-3">
              <Phone className="size-5 text-teal" /> +234 800 000 0000
            </p>
            <p className="flex items-center gap-3">
              <MapPin className="size-5 text-teal" /> Lagos, Nigeria
            </p>
          </div>
        </section>
        <ContactForm />
      </main>
      <SiteFooter />
    </div>
  );
}
