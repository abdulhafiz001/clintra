import Image from "next/image";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="bg-navy px-4 py-20 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-teal">About Clintra</p>
            <h1 className="mt-3 font-display text-4xl font-bold">Built for Nigerian clinics, doctors, and patients.</h1>
            <p className="mt-5 text-lg leading-8 text-[#d9e4f2]">
              Clintra helps healthcare providers replace fragmented calls, paper registers, and scattered patient notes with one polished operating system.
            </p>
          </div>
        </section>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Image
            className="rounded-2xl object-cover shadow-card"
            src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900"
            alt="Doctor speaking with a patient"
            width={900}
            height={650}
          />
          <div>
            <h2 className="font-display text-3xl font-bold text-navy">A local-first platform with production-grade polish.</h2>
            <p className="mt-5 leading-8 text-muted">
              We focus on the realities of Nigerian healthcare: phone-first patients, clinic teams that need speed, local payments, SMS reminders, and professional public pages that build trust.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { title: "Bookings", body: "Online scheduling with SMS and email confirmations." },
                { title: "Patients", body: "Lightweight CRM tuned for high-volume front desks." },
                { title: "Public pages", body: "Trusted profiles for each doctor and clinic." },
              ].map((item) => (
                <Card key={item.title} className="text-center shadow-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="font-display text-lg text-navy">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-center text-sm leading-relaxed">{item.body}</CardDescription>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Card className="mt-10 border-teal/20 shadow-card">
              <CardHeader>
                <CardTitle className="font-display text-xl text-navy">What teams tell us</CardTitle>
                <CardDescription>Early adopters across Lagos and Abuja.</CardDescription>
              </CardHeader>
              <CardContent>
                <blockquote className="text-muted border-l-2 border-teal pl-4 text-sm leading-relaxed italic">
                  &ldquo;We cut phone tag by half in the first month. Patients actually show up because reminders land on
                  WhatsApp and SMS.&rdquo;
                </blockquote>
                <p className="text-navy mt-4 text-sm font-semibold">— Practice manager, multi-location clinic</p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
