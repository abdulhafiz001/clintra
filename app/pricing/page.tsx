import { MarketingPageHero } from "@/components/landing/MarketingPageHero";
import { PricingCards } from "@/components/landing/PricingCards";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <SiteHeader />
      <MarketingPageHero
        eyebrow="Pricing"
        title="Simple plans for Nigerian care teams"
        description="Start free for 5 days. Choose a plan for your clinic or solo practice when you are ready."
        crumbs={[{ label: "Home", href: "/" }, { label: "Pricing" }]}
      />
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <PricingCards />

        <Card className="mt-16 rounded-3xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-2xl font-extrabold text-[#1a2b5f]">Pricing FAQ</CardTitle>
            <CardDescription>Common questions from clinic owners and solo practitioners.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion className="w-full space-y-2">
              {[
                {
                  q: "Is there a free trial?",
                  a: "Yes. New workspaces start with a five-day trial so you can invite staff and test bookings end to end.",
                },
                {
                  q: "Can I pay in naira?",
                  a: "Billing is priced and charged in Nigerian Naira through Paystack, with receipts suitable for local accounting.",
                },
                {
                  q: "What happens when I add more doctors?",
                  a: "Clinic plans scale by seat. Solo plans cover one provider with the same core feature set.",
                },
                {
                  q: "Do you offer implementation help?",
                  a: "Yes — contact us for onboarding blocks, data migration from spreadsheets, and staff training.",
                },
              ].map((item, i) => (
                <AccordionItem
                  key={item.q}
                  value={`faq-${i}`}
                  className="rounded-2xl border border-slate-100 bg-[#f8fafc] px-4 data-[state=open]:bg-white"
                >
                  <AccordionTrigger className="text-left text-sm font-extrabold text-[#1a2b5f] hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-slate-500">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
