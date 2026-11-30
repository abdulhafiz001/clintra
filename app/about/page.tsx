import { MarketingPageHero } from "@/components/landing/MarketingPageHero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SiteHeader />
      <MarketingPageHero
        eyebrow="About Clintra"
        title="Built for Nigerian clinics, doctors, and patients"
        description="Clintra helps healthcare providers replace fragmented calls, paper registers, and scattered patient notes with one polished operating system."
        crumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
      />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl font-extrabold text-[#1a2b5f]">
            A local-first platform with production-grade polish
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-500">
            We focus on the realities of Nigerian healthcare: phone-first patients, clinic teams that need speed, local
            payments, SMS reminders, and professional public pages that build trust.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { title: "Bookings", body: "Online scheduling with SMS and email confirmations." },
            { title: "Patients", body: "Lightweight CRM tuned for high-volume front desks." },
            { title: "Public pages", body: "Trusted profiles for each doctor and clinic." },
          ].map((item) => (
            <Card key={item.title} className="rounded-2xl border-slate-100 text-center shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="font-display text-lg font-extrabold text-[#1a2b5f]">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center text-sm leading-relaxed">{item.body}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-10 rounded-3xl border-[#00c9a7]/20 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-xl font-extrabold text-[#1a2b5f]">What teams tell us</CardTitle>
            <CardDescription>Early adopters across Lagos and Abuja.</CardDescription>
          </CardHeader>
          <CardContent>
            <blockquote className="border-l-2 border-[#00c9a7] pl-4 text-sm italic leading-relaxed text-slate-500">
              &ldquo;We cut phone tag by half in the first month. Patients actually show up because reminders land on
              SMS and email.&rdquo;
            </blockquote>
            <p className="mt-4 text-sm font-extrabold text-[#1a2b5f]">— Practice manager, multi-location clinic</p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
