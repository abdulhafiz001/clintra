import { CreditCard } from "lucide-react";
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage";

export default function ClinicBillingPage() {
  return <PlaceholderPage eyebrow="Billing" title="Clinic billing" description="Paystack subscription checkout, current plan, and payment history will be managed here." icon={<CreditCard className="size-8" />} />;
}
