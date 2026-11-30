import Link from "next/link";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Privacy & Security | Clintra",
  description: "How Clintra handles clinic and patient information.",
};

const sections = [
  {
    title: "What we store",
    body: "Clintra stores account details, clinic and doctor profiles, appointment records, and the patient contact information needed to run a practice. Each clinic's data is separated from other clinics' data.",
  },
  {
    title: "How we use it",
    body: "Information is used to provide the product: booking, reminders, records, and dashboards. We do not sell patient information or use it for advertising.",
  },
  {
    title: "Your choices",
    body: "Clinic administrators can update or remove records in the dashboard. To request an account deletion or a copy of your data, use the contact page and we will respond to the verified account owner.",
  },
  {
    title: "Security",
    body: "Passwords are stored as salted hashes, sessions are cookie-based, and administrative actions require an authenticated account with the right role. No system can guarantee absolute security; report concerns through the contact page.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#00a893]">Trust</span>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-[#1a2b5f]">Privacy &amp; Security</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          A plain-language summary of how Clintra handles information. For a formal data-processing agreement, contact us.
        </p>
        <div className="mt-10 grid gap-5">
          {sections.map((section) => (
            <Card key={section.title} className="rounded-2xl border-slate-100">
              <CardHeader>
                <CardTitle className="font-display text-lg text-[#1a2b5f]">{section.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-slate-600">{section.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="mt-8 text-sm text-slate-500">
          Questions? <Link className="font-semibold text-[#00a893] hover:underline" href="/contact">Contact us</Link>.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
