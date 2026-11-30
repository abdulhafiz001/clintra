import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { getTenantScope } from "@/lib/auth/scope";

export default async function BillingCallbackPage() {
  const scope = await getTenantScope();
  const dashboardHref = scope.clinicId ? "/dashboard/clinic/billing" : "/dashboard/doctor/billing";

  return (
    <section className="mx-auto flex min-h-96 max-w-xl flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
      <span className="rounded-2xl bg-[#00c9a7]/15 p-4 text-[#00a893]">
        <CheckCircle2 className="size-8" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">Payment received</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
        We&apos;re confirming your subscription with Paystack. Your plan will be active shortly — reload the
        billing page in a moment if it hasn&apos;t updated yet.
      </p>
      <ButtonLink href={dashboardHref} className="mt-6 h-11 rounded-xl bg-[#1a6fd4] px-6 text-xs font-bold text-white">
        Back to billing
      </ButtonLink>
      <Link href="/dashboard" className="mt-4 text-xs font-semibold text-slate-400 hover:text-[#1a6fd4]">
        Go to dashboard
      </Link>
    </section>
  );
}
