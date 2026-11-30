import { CheckCircle2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PRICING_CARDS, planRegistrationHref } from "@/lib/plans";
import { cn, formatNaira } from "@/lib/utils";

export function PricingCards() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {PRICING_CARDS.map((plan) => (
        <article
          key={plan.key}
          className={cn(
            "relative flex flex-col rounded-3xl border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md",
            plan.highlighted
              ? "border-[#00c9a7] shadow-[0_12px_32px_rgba(0,201,167,0.12)]"
              : "border-slate-100 hover:border-[#1a6fd4]/20",
          )}
        >
          {plan.highlighted ? (
            <span className="absolute right-4 top-4 rounded-full bg-[#00c9a7]/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#00a893]">
              Most popular
            </span>
          ) : null}

          <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#00a893]">{plan.audience}</p>
          <h3 className="mt-2 font-display text-xl font-extrabold text-[#1a2b5f]">{plan.name}</h3>
          <p className="mt-2 min-h-12 text-sm leading-relaxed text-slate-500">{plan.description}</p>

          <div className="mt-5">
            <span className="font-display text-3xl font-extrabold text-[#1a2b5f]">{formatNaira(plan.price)}</span>
            <span className="text-sm text-slate-400"> / {plan.interval}</span>
          </div>

          <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-600">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#00c9a7]" />
                {feature}
              </li>
            ))}
          </ul>

          <ButtonLink
            href={planRegistrationHref(plan)}
            variant={plan.highlighted ? "primary" : "outline"}
            className={cn(
              "mt-6 h-11 w-full rounded-xl text-sm font-bold transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]",
              plan.highlighted
                ? "bg-[#1a6fd4] text-white hover:bg-[#155bb5]"
                : "border-slate-200 text-[#1a2b5f] hover:border-[#00c9a7]/40 hover:bg-[#00c9a7]/5",
            )}
          >
            Get started free
          </ButtonLink>
        </article>
      ))}
    </div>
  );
}
