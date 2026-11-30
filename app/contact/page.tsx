import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/landing/ContactForm";
import { MarketingPageHero } from "@/components/landing/MarketingPageHero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Card, CardContent } from "@/components/ui/card";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SiteHeader />
      <MarketingPageHero
        eyebrow="Contact"
        title="Let's help your practice go live"
        description="Talk to the Clintra team about onboarding, pricing, partnerships, and product support."
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />
      <main className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <section className="space-y-4">
          {[
            { icon: Mail, label: "hello@clintra.com" },
            { icon: Phone, label: "+234 800 000 0000" },
            { icon: MapPin, label: "Lagos, Nigeria" },
          ].map(({ icon: Icon, label }) => (
            <Card key={label} className="rounded-2xl border-slate-100 shadow-sm">
              <CardContent className="flex items-center gap-3 p-4">
                <div className="rounded-xl bg-[#00c9a7]/10 p-2.5 text-[#00c9a7]">
                  <Icon className="size-4" />
                </div>
                <span className="text-sm font-semibold text-[#1a2b5f]">{label}</span>
              </CardContent>
            </Card>
          ))}
        </section>
        <ContactForm />
      </main>
      <SiteFooter />
    </div>
  );
}
