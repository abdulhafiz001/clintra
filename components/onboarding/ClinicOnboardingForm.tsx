"use client";

import { ChevronLeft, ChevronRight, Loader2, Landmark, Sparkles, Clock, CheckCircle2, ShieldCheck, Globe, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { NIGERIAN_STATES, SERVICE_CHIPS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { clinicOnboardingSchema } from "@/lib/validations/dashboard";

const STEPS = ["Clinic profile", "Services", "Working hours", "Review"] as const;

type WorkingRow = {
  day: string;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
};

const DEFAULT_HOURS: WorkingRow[] = [
  { day: "Monday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Tuesday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Wednesday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Thursday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Friday", openTime: "08:00", closeTime: "17:00", isClosed: false },
  { day: "Saturday", openTime: "09:00", closeTime: "14:00", isClosed: false },
];

export function ClinicOnboardingForm() {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [description, setDescription] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState<string>("Lagos");
  const [website, setWebsite] = useState("");

  const [services, setServices] = useState<string[]>(["General Consultation"]);
  const [workingHours, setWorkingHours] = useState<WorkingRow[]>(() => DEFAULT_HOURS.map((r) => ({ ...r })));

  const progressValue = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  const toggleService = (service: string) => {
    setServices((current) =>
      current.includes(service) ? current.filter((item) => item !== service) : [...current, service],
    );
  };

  const updateHour = (day: string, patch: Partial<WorkingRow>) => {
    setWorkingHours((rows) => rows.map((r) => (r.day === day ? { ...r, ...patch } : r)));
  };

  const payload = useMemo(
    () => ({
      description: description.trim(),
      street: street.trim(),
      city: city.trim(),
      state: state as (typeof NIGERIAN_STATES)[number],
      services,
      workingHours: workingHours.map((w) => ({
        day: w.day,
        openTime: w.openTime,
        closeTime: w.closeTime,
        isClosed: w.isClosed,
      })),
      website: website.trim(),
    }),
    [description, street, city, state, services, workingHours, website],
  );

  const step0Ok = description.trim().length >= 20 && street.trim().length >= 2 && city.trim().length >= 2;
  const step1Ok = services.length >= 1;
  const timeRe = /^\d{2}:\d{2}$/;
  const step2Ok = workingHours.every(
    (w) =>
      w.isClosed || (timeRe.test(w.openTime) && timeRe.test(w.closeTime) && w.openTime < w.closeTime),
  );

  const canGoNext =
    (step === 0 && step0Ok) || (step === 1 && step1Ok) || (step === 2 && step2Ok) || step === 3;

  const goNext = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
  };

  const goBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const submit = async () => {
    const parsed = clinicOnboardingSchema.safeParse({
      ...payload,
      services,
      website: website.trim() === "" ? "" : website.trim(),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/onboarding/clinic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as { success: boolean; error?: string; message?: string };

      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to save onboarding.");
        return;
      }

      toast.success(result.message ?? "Clinic profile completed successfully!");
      router.push("/dashboard/clinic");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-slate-100 shadow-[0_15px_40px_rgba(0,0,0,0.04)] w-full text-left rounded-3xl overflow-hidden bg-white">
      <CardHeader className="space-y-6 p-6 sm:p-8 bg-slate-50/40 border-b border-slate-50">
        
        {/* Sleek Onboarding Progress (No Gradients) */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              Onboarding Setup Progress
            </span>
            <span className="text-xs font-bold text-[#1a6fd4]">
              Step {step + 1} of {STEPS.length}
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#00c9a7] transition-all duration-500 ease-in-out"
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>

        {/* Step details header */}
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-white border border-slate-100 p-3 shadow-sm text-[#00c9a7] shrink-0">
            {step === 0 && <Landmark className="size-6 text-[#1a6fd4]" />}
            {step === 1 && <Sparkles className="size-6 text-[#00c9a7]" />}
            {step === 2 && <Clock className="size-6 text-cyan" />}
            {step === 3 && <ShieldCheck className="size-6 text-emerald-500" />}
          </div>
          <div>
            <CardTitle className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
              {STEPS[step]}
            </CardTitle>
            <CardDescription className="text-sm text-slate-400 mt-1 leading-relaxed">
              {step === 0 && "Describe your healthcare facility and where patients can find your workspace."}
              {step === 1 && "Choose the medical services patients can instantly request from your booking calendar."}
              {step === 2 && "Configure regular operational hours for your front desk scheduling team."}
              {step === 3 && "Review all parameters before activating your clinic's public profile."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 sm:p-8">
        
        {/* Step 0: Profile */}
        {step === 0 ? (
          <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
            <div className="grid gap-2">
              <Label htmlFor="co-desc" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                Clinic description (minimum 20 characters)
              </Label>
              <Textarea
                id="co-desc"
                className="min-h-32 rounded-2xl border-slate-100 px-4 py-3 text-sm focus-visible:ring-ring/20 transition-all placeholder:text-slate-400 text-slate-700 leading-relaxed"
                placeholder="Briefly describe your clinical specializations, departments, and general care standards..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {!step0Ok && description.length > 0 && description.trim().length < 20 ? (
                <p className="text-destructive text-xs font-medium">Please enter at least 20 characters to proceed.</p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="co-street" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Street address
                </Label>
                <Input id="co-street" placeholder="e.g. 15 Admiralty Way" value={street} onChange={(e) => setStreet(e.target.value)} />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="co-city" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  City / LGA
                </Label>
                <Input id="co-city" placeholder="e.g. Lekki Phase 1" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="co-state" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  State
                </Label>
                <select
                  id="co-state"
                  className="border-input bg-background h-11 md:h-12 w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition-all focus:border-ring focus:ring-2 focus:ring-ring/20"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                >
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="co-web" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Website URL (optional)
                </Label>
                <Input id="co-web" placeholder="https://example.com" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
            </div>
          </div>
        ) : null}

        {/* Step 1: Services */}
        {step === 1 ? (
          <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
            <Label className="text-xs font-bold text-slate-700 tracking-wide uppercase block">
              Offered Medical Services
            </Label>
            <div className="flex flex-wrap gap-2.5">
              {SERVICE_CHIPS.map((service) => {
                const isActive = services.includes(service);
                return (
                  <button
                    key={service}
                    type="button"
                    className={cn(
                      "rounded-xl border px-4.5 py-3 text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer",
                      isActive
                        ? "border-[#1a6fd4]/30 bg-[#1a6fd4]/5 text-[#1a6fd4]"
                        : "border-slate-100 bg-slate-50/50 text-slate-500 hover:bg-slate-100/50",
                    )}
                    onClick={() => toggleService(service)}
                  >
                    {service}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Step 2: Working hours */}
        {step === 2 ? (
          <div className="grid gap-4 animate-[slideIn_0.3s_ease-out]">
            <p className="text-xs text-slate-400 font-semibold mb-2">
              Toggle days of operation on/off and specify clinical schedule hours.
            </p>
            <div className="space-y-3">
              {workingHours.map((row) => (
                <div
                  key={row.day}
                  className={cn(
                    "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between transition-all",
                    row.isClosed ? "border-slate-100 bg-slate-50/30 opacity-70" : "border-slate-100 bg-white shadow-sm"
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <Switch
                      id={`closed-${row.day}`}
                      checked={!row.isClosed}
                      onCheckedChange={(v) => updateHour(row.day, { isClosed: v !== true })}
                    />
                    <Label htmlFor={`closed-${row.day}`} className="w-24 font-bold text-slate-700 cursor-pointer select-none">
                      {row.day}
                    </Label>
                  </div>
                  {row.isClosed ? (
                    <span className="text-xs font-bold text-slate-400 bg-slate-100 rounded-full px-3 py-1 shrink-0">Closed</span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        type="time"
                        className="w-32 rounded-xl h-10 border-slate-100"
                        value={row.openTime}
                        onChange={(e) => updateHour(row.day, { openTime: e.target.value })}
                      />
                      <span className="text-xs font-bold text-slate-400">to</span>
                      <Input
                        type="time"
                        className="w-32 rounded-xl h-10 border-slate-100"
                        value={row.closeTime}
                        onChange={(e) => updateHour(row.day, { closeTime: e.target.value })}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Step 3: Review */}
        {step === 3 ? (
          <div className="grid gap-4 text-sm animate-[slideIn_0.3s_ease-out]">
            
            <div className="rounded-2xl border border-slate-100 p-5 bg-slate-50/50">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1a6fd4] uppercase tracking-wider mb-2.5">
                <Landmark className="size-4" />
                <span>Clinic Profile details</span>
              </div>
              <p className="whitespace-pre-wrap text-slate-600 text-sm leading-relaxed font-medium">{description || "—"}</p>
              <Separator className="my-3.5 bg-slate-100" />
              <p className="text-xs font-bold text-slate-500 mt-2 flex items-center gap-1">
                <MapPin className="size-4 text-[#00c9a7]" />
                {street}, {city}, {state}
              </p>
              {website ? (
                <p className="text-xs font-bold text-slate-500 mt-1.5 flex items-center gap-1">
                  <Globe className="size-4 text-cyan" />
                  Website: {website}
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-slate-100 p-5 bg-slate-50/50">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00c9a7] uppercase tracking-wider mb-3">
                <Sparkles className="size-4" />
                <span>Offered Services</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {services.map((s) => (
                  <Badge key={s} className="bg-[#00c9a7]/10 border border-[#00c9a7]/20 text-[#00a893] rounded-lg px-2.5 py-1 text-xs font-bold">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 p-5 bg-slate-50/50">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan uppercase tracking-wider mb-3">
                <Clock className="size-4" />
                <span>Roster Schedule Hours</span>
              </div>
              <ul className="grid gap-2 text-xs text-slate-600 font-semibold sm:grid-cols-2">
                {workingHours.map((w) => (
                  <li key={w.day} className="flex items-center justify-between border-b border-slate-100 pb-1.5 last:border-0 last:pb-0">
                    <span className="text-slate-500">{w.day}:</span>{" "}
                    <span>{w.isClosed ? <span className="text-slate-400">Closed</span> : `${w.openTime} – ${w.closeTime}`}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        ) : null}

      </CardContent>

      <CardFooter className="flex flex-wrap justify-between gap-3 border-t border-slate-100 p-6 sm:p-8 bg-slate-50/20">
        <Button 
          disabled={step === 0} 
          type="button" 
          variant="outline" 
          onClick={goBack}
          className="h-11 rounded-xl text-xs font-bold border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-1.5 cursor-pointer select-none"
        >
          <ChevronLeft className="size-4" />
          Back
        </Button>
        
        {step < STEPS.length - 1 ? (
          <Button 
            disabled={!canGoNext} 
            type="button" 
            onClick={goNext}
            className="h-11 rounded-xl text-xs font-bold bg-[#1a6fd4] hover:bg-[#155bb5] text-white flex items-center justify-center gap-1.5 cursor-pointer select-none"
          >
            Continue
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button 
            disabled={isSubmitting} 
            type="button" 
            onClick={submit}
            className="h-11 rounded-xl text-xs font-bold bg-[#00c9a7] hover:bg-[#00b395] text-[#1a2b5f] flex items-center justify-center gap-1.5 cursor-pointer select-none"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Completing Onboarding…
              </>
            ) : (
              <>
                Activate Clinic Profile
                <CheckCircle2 className="size-4" />
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
