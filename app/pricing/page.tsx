import { PricingCards } from "@/components/landing/PricingCards";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-wide text-teal">Pricing</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-navy">Simple plans for Nigerian care teams.</h1>
          <p className="mt-4 text-muted">
            Start free for 5 days. Choose a plan for your clinic or solo practice when you are ready.
          </p>
        </div>
        <PricingCards />

        <Card className="mt-16 shadow-card">
          <CardHeader>
            <CardTitle className="font-display text-2xl text-navy">Pricing FAQ</CardTitle>
            <CardDescription>Common questions from clinic owners and solo practitioners.</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion className="w-full space-y-3" defaultValue={[]}>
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
                <AccordionItem key={item.q} value={`faq-${i}`} className="rounded-xl border border-border px-4">
                  <AccordionTrigger className="text-left font-semibold text-navy hover:no-underline">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted text-sm leading-6">{item.a}</AccordionContent>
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
