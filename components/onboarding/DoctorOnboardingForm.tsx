"use client";

import { ChevronLeft, ChevronRight, Loader2, Sparkles, Clock, CheckCircle2, ShieldCheck, DollarSign } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress, ProgressLabel, ProgressTrack, ProgressIndicator, ProgressValue } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { NIGERIAN_STATES, SERVICE_CHIPS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { doctorOnboardingSchema } from "@/lib/validations/dashboard";

const STEPS = ["Profile", "Practice & services", "Availability", "Review"] as const;

const DAY_ROWS = [
  { dayOfWeek: 1, label: "Monday" },
  { dayOfWeek: 2, label: "Tuesday" },
  { dayOfWeek: 3, label: "Wednesday" },
  { dayOfWeek: 4, label: "Thursday" },
  { dayOfWeek: 5, label: "Friday" },
  { dayOfWeek: 6, label: "Saturday" },
  { dayOfWeek: 0, label: "Sunday" },
] as const;

type DaySlotState = {
  dayOfWeek: number;
  label: string;
  isAvailable: boolean;
  startTime: string;
  endTime: string;
};

function initialAvailability(): DaySlotState[] {
  return DAY_ROWS.map((d) => ({
    dayOfWeek: d.dayOfWeek,
    label: d.label,
    isAvailable: d.dayOfWeek >= 1 && d.dayOfWeek <= 5,
    startTime: "09:00",
    endTime: d.dayOfWeek === 5 ? "14:00" : "15:00",
  }));
}

export function DoctorOnboardingForm() {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [bio, setBio] = useState("");
  const [consultationFee, setConsultationFee] = useState(0);
  const [appointmentDuration, setAppointmentDuration] = useState(30);
  const [languages, setLanguages] = useState("English");

  const [services, setServices] = useState<string[]>(["General Consultation"]);
  const [clinicName, setClinicName] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState<string>("Lagos");

  const [daySlots, setDaySlots] = useState<DaySlotState[]>(() => initialAvailability());

  const progressValue = useMemo(() => ((step + 1) / STEPS.length) * 100, [step]);

  const toggleService = (service: string) => {
    setServices((current) =>
      current.includes(service) ? current.filter((item) => item !== service) : [...current, service],
    );
  };

  const updateDay = (dayOfWeek: number, patch: Partial<Pick<DaySlotState, "isAvailable" | "startTime" | "endTime">>) => {
    setDaySlots((rows) => rows.map((r) => (r.dayOfWeek === dayOfWeek ? { ...r, ...patch } : r)));
  };

  const availabilityPayload = useMemo(
    () =>
      daySlots
        .filter((d) => d.isAvailable)
        .map((d) => ({
          dayOfWeek: d.dayOfWeek,
          isAvailable: true,
          slots: [{ startTime: d.startTime, endTime: d.endTime }],
        })),
    [daySlots],
  );

  const payload = useMemo(
    () => ({
      bio: bio.trim(),
      consultationFee: Number(consultationFee),
      appointmentDuration: Number(appointmentDuration),
      languages: languages
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      services,
      clinicName: clinicName.trim() || undefined,
      street: street.trim() || undefined,
      city: city.trim(),
      state: state as (typeof NIGERIAN_STATES)[number],
      availability: availabilityPayload,
    }),
    [
      bio,
      consultationFee,
      appointmentDuration,
      languages,
      services,
      clinicName,
      street,
      city,
      state,
      availabilityPayload,
    ],
  );

  const step0Ok = bio.trim().length >= 20 && consultationFee >= 0 && appointmentDuration >= 10 && appointmentDuration <= 180;
  const step1Ok = city.trim().length >= 2 && services.length >= 1;
  const timeRe = /^\d{2}:\d{2}$/;
  const step2Ok =
    availabilityPayload.length > 0 &&
    availabilityPayload.every((a) => a.slots.every((s) => timeRe.test(s.startTime) && timeRe.test(s.endTime)));

  const canGoNext =
    (step === 0 && step0Ok) || (step === 1 && step1Ok) || (step === 2 && step2Ok) || step === 3;

  const goNext = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
  };

  const goBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  const submit = async () => {
    const parsed = doctorOnboardingSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/onboarding/doctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = (await response.json()) as { success: boolean; error?: string; message?: string };

      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to save onboarding.");
        return;
      }

      toast.success(result.message ?? "Doctor profile completed successfully!");
      router.push("/dashboard/doctor");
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
            {step === 0 && <ShieldCheck className="size-6 text-[#1a6fd4]" />}
            {step === 1 && <Sparkles className="size-6 text-[#00c9a7]" />}
            {step === 2 && <Clock className="size-6 text-cyan" />}
            {step === 3 && <CheckCircle2 className="size-6 text-emerald-500" />}
          </div>
          <div>
            <CardTitle className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
              {STEPS[step]}
            </CardTitle>
            <CardDescription className="text-sm text-slate-400 mt-1 leading-relaxed">
              {step === 0 && "Tell patients about your medical background, languages, and booking rules."}
              {step === 1 && "Choose offered medical services and confirm your consultation locations."}
              {step === 2 && "Set weekly patient appointment hours. Fine-tune any time in your dashboard."}
              {step === 3 && "Review all parameters before activating your doctor's public profile."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 sm:p-8">
        
        {/* Step 0: Profile */}
        {step === 0 ? (
          <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
            <div className="grid gap-2">
              <Label htmlFor="ob-bio" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                Short bio (minimum 20 characters)
              </Label>
              <Textarea
                id="ob-bio"
                className="min-h-32 rounded-2xl border-slate-100 px-4 py-3 text-sm focus-visible:ring-ring/20 transition-all placeholder:text-slate-400 text-slate-700 leading-relaxed"
                placeholder="Tell patients about your clinical experience, specialties, and healthcare model..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
              {!step0Ok && bio.length > 0 && bio.trim().length < 20 ? (
                <p className="text-destructive text-xs font-medium">Please enter at least 20 characters to proceed.</p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="ob-fee" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Consultation fee (NGN)
                </Label>
                <Input
                  id="ob-fee"
                  min={0}
                  type="number"
                  placeholder="e.g. 5000"
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(Number(e.target.value))}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="ob-duration" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Slot duration (minutes)
                </Label>
                <Input
                  id="ob-duration"
                  min={10}
                  max={180}
                  type="number"
                  placeholder="30"
                  value={appointmentDuration}
                  onChange={(e) => setAppointmentDuration(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="ob-lang" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                Languages spoken (comma-separated)
              </Label>
              <Input id="ob-lang" placeholder="English, Yoruba, Igbo" value={languages} onChange={(e) => setLanguages(e.target.value)} />
            </div>
          </div>
        ) : null}

        {/* Step 1: Practice & services */}
        {step === 1 ? (
          <div className="grid gap-5 animate-[slideIn_0.3s_ease-out]">
            <div>
              <Label className="text-xs font-bold text-slate-700 tracking-wide uppercase block mb-3">
                Select Your Services
              </Label>
              <div className="flex flex-wrap gap-2.5">
                {SERVICE_CHIPS.slice(0, 12).map((service) => {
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

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="ob-clinic" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Clinic / practice name (optional)
                </Label>
                <Input id="ob-clinic" placeholder="e.g. Genesis Specialist Clinic" value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
              </div>
              
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="ob-street" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Street address (optional)
                </Label>
                <Input id="ob-street" placeholder="e.g. 24 Alfred Rewane Road" value={street} onChange={(e) => setStreet(e.target.value)} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="ob-city" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  City / LGA
                </Label>
                <Input id="ob-city" placeholder="e.g. Ikoyi" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="ob-state" className="text-xs font-bold text-slate-700 tracking-wide uppercase">
                  State
                </Label>
                <select
                  id="ob-state"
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
            </div>
          </div>
        ) : null}

        {/* Step 2: Availability */}
        {step === 2 ? (
          <div className="grid gap-4 animate-[slideIn_0.3s_ease-out]">
            <p className="text-xs text-slate-400 font-semibold mb-2">
              Toggle your available days and set your operational hours.
            </p>
            <div className="space-y-3">
              {daySlots.map((row) => (
                <div
                  key={row.dayOfWeek}
                  className={cn(
                    "flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between transition-all",
                    !row.isAvailable ? "border-slate-100 bg-slate-50/30 opacity-70" : "border-slate-100 bg-white shadow-sm"
                  )}
                >
                  <div className="flex items-center gap-3.5">
                    <Switch
                      id={`day-${row.dayOfWeek}`}
                      checked={row.isAvailable}
                      onCheckedChange={(v) => updateDay(row.dayOfWeek, { isAvailable: v === true })}
                    />
                    <Label htmlFor={`day-${row.dayOfWeek}`} className="w-24 font-bold text-slate-700 cursor-pointer select-none">
                      {row.label}
                    </Label>
                  </div>
                  {row.isAvailable ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        type="time"
                        className="w-32 rounded-xl h-10 border-slate-100"
                        value={row.startTime}
                        onChange={(e) => updateDay(row.dayOfWeek, { startTime: e.target.value })}
                      />
                      <span className="text-xs font-bold text-slate-400">to</span>
                      <Input
                        type="time"
                        className="w-32 rounded-xl h-10 border-slate-100"
                        value={row.endTime}
                        onChange={(e) => updateDay(row.dayOfWeek, { endTime: e.target.value })}
                      />
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-400 bg-slate-100 rounded-full px-3 py-1 shrink-0">Unavailable</span>
                  )}
                </div>
              ))}
            </div>
            {!step2Ok ? (
              <p className="text-destructive text-xs font-semibold mt-2">
                * Please enable at least one active weekday schedule.
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Step 3: Review */}
        {step === 3 ? (
          <div className="grid gap-4 text-sm animate-[slideIn_0.3s_ease-out]">
            
            <div className="rounded-2xl border border-slate-100 p-5 bg-slate-50/50">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1a6fd4] uppercase tracking-wider mb-2.5">
                <ShieldCheck className="size-4" />
                <span>Professional Bio & Rates</span>
              </div>
              <p className="whitespace-pre-wrap text-slate-600 text-sm leading-relaxed font-medium">{bio || "—"}</p>
              <Separator className="my-3.5 bg-slate-100" />
              <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-500 mt-2">
                <span className="flex items-center gap-1"><DollarSign className="size-4 text-[#00c9a7]" /> Fee: ₦{consultationFee}</span>
                <span>· Slot Duration: {appointmentDuration} mins</span>
                <span>· Languages: {languages}</span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 p-5 bg-slate-50/50">
              <div className="flex items-center gap-2 text-xs font-bold text-[#00c9a7] uppercase tracking-wider mb-3">
                <Sparkles className="size-4" />
                <span>Services & Practice locations</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3.5">
                {services.map((s) => (
                  <Badge key={s} className="bg-[#00c9a7]/10 border border-[#00c9a7]/20 text-[#00a893] rounded-lg px-2.5 py-1 text-xs font-bold">
                    {s}
                  </Badge>
                ))}
              </div>
              <p className="text-xs font-bold text-slate-400 mt-2 flex items-center gap-1">
                Clinical site: {[clinicName, street, city, state].filter(Boolean).join(", ") || "—"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 p-5 bg-slate-50/50">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan uppercase tracking-wider mb-3">
                <Clock className="size-4" />
                <span>Active Availability Calendar</span>
              </div>
              <ul className="grid gap-2 text-xs text-slate-600 font-semibold sm:grid-cols-2">
                {daySlots
                  .filter((d) => d.isAvailable)
                  .map((d) => (
                    <li key={d.dayOfWeek} className="flex items-center justify-between border-b border-slate-100 pb-1.5 last:border-0 last:pb-0">
                      <span className="text-slate-500">{d.label}:</span>{" "}
                      <span>{d.startTime} – {d.endTime}</span>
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
                Activate Professional Profile
                <CheckCircle2 className="size-4" />
              </>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
