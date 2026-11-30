import { LockKeyhole } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

export function UpgradeRequired({
  feature,
  billingHref,
  reason,
}: {
  feature: string;
  billingHref: string;
  reason?: string;
}) {
  return (
    <section className="flex min-h-80 flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-16 text-center">
      <span className="rounded-2xl bg-[#1a6fd4]/10 p-4 text-[#1a6fd4]">
        <LockKeyhole className="size-7" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">{feature} is a paid feature</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {reason ?? "Upgrade your plan to unlock this workspace. Your existing data is safe and will be here when you upgrade."}
      </p>
      <ButtonLink href={billingHref} className="mt-6 h-11 rounded-xl bg-[#1a6fd4] px-6 text-xs font-bold text-white">
        View plans
      </ButtonLink>
    </section>
  );
}
