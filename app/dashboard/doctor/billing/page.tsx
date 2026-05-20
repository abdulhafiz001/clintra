import { CreditCard } from "lucide-react";
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage";

export default function DoctorBillingPage() {
  return <PlaceholderPage eyebrow="Billing" title="Doctor billing" description="Paystack subscription checkout, current plan, and payment history will be managed here." icon={<CreditCard className="size-8" />} />;
}
