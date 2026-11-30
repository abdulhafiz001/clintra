import { MARKETING_FEATURES } from "@/lib/constants";
import { MarketingPageHero } from "@/components/landing/MarketingPageHero";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SiteHeader />
      <MarketingPageHero
        eyebrow="Features"
        title="Tools for modern clinic operations"
        description="Everything you need to manage bookings, patients, and your public presence — built for Nigerian healthcare teams."
        crumbs={[{ label: "Home", href: "/" }, { label: "Features" }]}
      />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MARKETING_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="rounded-2xl border-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#00c9a7]/30 hover:shadow-md"
              >
                <CardHeader>
                  <div className="mb-2 inline-flex rounded-xl bg-[#00c9a7]/10 p-2.5 text-[#00c9a7]">
                    <Icon className="size-5" aria-hidden />
                  </div>
                  <CardTitle className="font-display text-lg font-extrabold text-[#1a2b5f]">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">{feature.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
