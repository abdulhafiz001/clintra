import { CheckCircle } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PRICING_CARDS } from "@/lib/plans";
import { cn, formatNaira } from "@/lib/utils";

export function PricingCards() {
  return (
    <div className="grid gap-5 lg:grid-cols-4">
      {PRICING_CARDS.map((plan) => (
        <article
          key={plan.key}
          className={cn(
            "relative rounded-xl border bg-white p-6 shadow-card",
            plan.highlighted ? "border-teal" : "border-border",
          )}
        >
          {plan.highlighted ? (
            <span className="absolute right-4 top-4 rounded-md bg-teal px-3 py-1 text-xs font-bold text-navy">
              Most Popular
            </span>
          ) : null}
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-muted">{plan.audience}</p>
          <h3 className="mt-3 font-display text-xl font-bold text-navy">{plan.name}</h3>
          <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{plan.description}</p>
          <div className="mt-5">
            <span className="font-display text-3xl font-bold text-navy">{formatNaira(plan.price)}</span>
            <span className="text-sm text-muted"> / {plan.interval}</span>
          </div>
          <ul className="mt-6 space-y-3 text-sm text-navy">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <CheckCircle className="mt-0.5 size-4 shrink-0 text-teal" />
                {feature}
              </li>
            ))}
          </ul>
          <ButtonLink className="mt-6 w-full" href="/register" variant={plan.highlighted ? "primary" : "outline"}>
            Start 5-Day Trial
          </ButtonLink>
        </article>
      ))}
    </div>
  );
}
