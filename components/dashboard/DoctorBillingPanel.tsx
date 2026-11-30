"use client";

import { format } from "date-fns";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PLANS, type PlanKey } from "@/lib/plans";
import { formatNaira } from "@/lib/utils";
import { cn } from "@/lib/utils";

type BillingSnapshot = {
  subscriptionPlan: string;
  subscriptionStatus: string;
  trialEndDate?: string | null;
  firstName?: string;
  lastName?: string;
};

const doctorPlans: PlanKey[] = ["solo_monthly", "solo_yearly"];

export function DoctorBillingPanel({ snapshot }: { snapshot: BillingSnapshot | null }) {
  const toast = useToast();
  const [loadingPlan, setLoadingPlan] = useState<PlanKey | null>(null);

  const activePlan = snapshot?.subscriptionPlan ?? "trial";
  const activeStatus = snapshot?.subscriptionStatus ?? "trial";
  const isTrial = activeStatus === "trial" || activePlan === "trial";
  const trialEnds = snapshot?.trialEndDate ? new Date(snapshot.trialEndDate) : null;

  async function startCheckout(planKey: PlanKey) {
    setLoadingPlan(planKey);
    try {
      const res = await fetch("/api/billing/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey }),
      });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: { data?: { authorization_url?: string } };
      };

      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Could not start checkout right now.");
        return;
      }

      const checkoutUrl = json.data?.data?.authorization_url;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }

      toast.success("Checkout initialized.");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoadingPlan(null);
    }
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div>
        <span className="inline-flex rounded-full bg-[#1a6fd4]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1a6fd4]">
          Billing
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
          Plan & payments
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your Clintra subscription and keep your booking workspace active.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="overflow-hidden rounded-3xl border-slate-100 shadow-sm">
          <div className="border-b border-slate-100 bg-[#0f172a] px-6 py-8 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Current plan</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold">
                  {isTrial ? "Free trial" : PLANS[activePlan as PlanKey]?.name ?? "Active plan"}
                </h2>
                <p className="mt-2 text-sm text-slate-300">
                  {snapshot?.firstName ? `Dr. ${snapshot.firstName} ${snapshot.lastName}` : "Your doctor workspace"}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-3">
                <CreditCard className="size-6 text-[#00c9a7]" />
              </div>
            </div>
          </div>
          <CardContent className="grid gap-4 p-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoTile
                label="Status"
                value={isTrial ? "Trial active" : activeStatus.replace("_", " ")}
                tone="teal"
              />
              <InfoTile
                label={isTrial ? "Trial ends" : "Billing cycle"}
                value={
                  isTrial && trialEnds
                    ? format(trialEnds, "MMM d, yyyy")
                    : PLANS[activePlan as PlanKey]?.interval ?? "Monthly"
                }
                tone="blue"
              />
            </div>

            {isTrial ? (
              <div className="rounded-2xl border border-[#00c9a7]/20 bg-[#00c9a7]/5 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-800">Your trial is still running</p>
                <p className="mt-1 leading-relaxed">
                  Upgrade before your trial ends to keep your booking page, patient records, and reminders live without interruption.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#1a6fd4]/20 bg-[#1a6fd4]/5 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-800">Subscription active</p>
                <p className="mt-1 leading-relaxed">
                  Your workspace billing is in good standing. You can switch plans anytime below.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-slate-100 shadow-sm">
          <CardContent className="grid gap-3 p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Included with your plan</p>
            {[
              "Personal booking page",
              "Online appointment scheduling",
              "Patient directory & visit history",
              "Email reminders for bookings",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/50 px-4 py-3">
                <CheckCircle2 className="size-4 shrink-0 text-[#00c9a7]" />
                <span className="text-sm font-semibold text-slate-700">{item}</span>
              </div>
            ))}
            <div className="mt-2 flex items-center gap-2 rounded-xl border border-[#1a6fd4]/20 bg-[#1a6fd4]/5 px-4 py-3 text-xs font-semibold text-[#1a6fd4]">
              <ShieldCheck className="size-4" />
              Secure payments powered by Paystack
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="size-5 text-[#1a6fd4]" />
          <h2 className="font-display text-xl font-bold text-slate-900">Choose a plan</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {doctorPlans.map((planKey) => {
            const plan = PLANS[planKey];
            const highlighted = planKey === "solo_yearly";
            const isCurrent = activePlan === planKey;

            return (
              <Card
                key={planKey}
                className={cn(
                  "overflow-hidden rounded-3xl border shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
                  highlighted ? "border-[#1a6fd4]/30" : "border-slate-100",
                )}
              >
                <div className={cn("border-b px-6 py-5", highlighted ? "bg-[#1a6fd4]/5" : "bg-slate-50/50")}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{plan.interval}</p>
                      <h3 className="mt-1 font-display text-xl font-extrabold text-slate-900">{plan.name}</h3>
                    </div>
                    {highlighted ? (
                      <span className="rounded-full bg-[#1a6fd4] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        Best value
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-4 font-display text-3xl font-extrabold text-[#1a6fd4]">
                    {formatNaira(plan.price)}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{plan.description}</p>
                </div>
                <CardContent className="space-y-4 p-6">
                  <ul className="space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="size-4 text-[#00c9a7]" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    disabled={isCurrent || loadingPlan === planKey}
                    onClick={() => startCheckout(planKey)}
                    className={cn(
                      "h-11 w-full rounded-xl text-xs font-bold",
                      highlighted
                        ? "bg-[#1a6fd4] hover:bg-[#155bb5] text-white"
                        : "bg-[#00c9a7] hover:bg-[#00b395] text-[#1a2b5f]",
                    )}
                  >
                    {loadingPlan === planKey ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Redirecting…
                      </>
                    ) : isCurrent ? (
                      "Current plan"
                    ) : (
                      "Upgrade with Paystack"
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function InfoTile({ label, value, tone }: { label: string; value: string; tone: "teal" | "blue" }) {
  const toneMap = {
    teal: "border-[#00c9a7]/20 bg-[#00c9a7]/5",
    blue: "border-[#1a6fd4]/20 bg-[#1a6fd4]/5",
  };

  return (
    <div className={cn("rounded-2xl border p-4", toneMap[tone])}>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-extrabold capitalize text-slate-900">{value}</p>
    </div>
  );
}
