"use client";

import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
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
    startTime: d.dayOfWeek === 5 ? "09:00" : "09:00",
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

      toast.success(result.message ?? "Profile completed.");
      router.push("/dashboard/doctor");
      router.refresh();
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-border shadow-card w-full text-left">
      <CardHeader className="space-y-4">
        <div>
          <Progress value={progressValue}>
            <div className="flex w-full items-center gap-2">
              <ProgressLabel>
                Step {step + 1} of {STEPS.length}
              </ProgressLabel>
              <ProgressValue />
            </div>
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>
        </div>
        <div>
          <CardTitle className="font-display text-xl">{STEPS[step]}</CardTitle>
          <CardDescription>
            {step === 0 && "Tell patients who you are and how consultations work."}
            {step === 1 && "Choose offered services and where you practice."}
            {step === 2 && "Set weekly hours. You can fine-tune later in the dashboard."}
            {step === 3 && "Confirm everything before going live."}
          </CardDescription>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="pt-6">
        {step === 0 ? (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="ob-bio">Short bio (min 20 characters)</Label>
              <Textarea
                id="ob-bio"
                className="min-h-28"
                placeholder="Tell patients about your practice."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
              {!step0Ok && bio.length > 0 && bio.trim().length < 20 ? (
                <p className="text-destructive text-xs">Bio must be at least 20 characters.</p>
              ) : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="ob-fee">Consultation fee (NGN)</Label>
                <Input
                  id="ob-fee"
                  min={0}
                  type="number"
                  value={consultationFee}
                  onChange={(e) => setConsultationFee(Number(e.target.value))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ob-duration">Slot duration (minutes)</Label>
                <Input
                  id="ob-duration"
                  min={10}
                  max={180}
                  type="number"
                  value={appointmentDuration}
                  onChange={(e) => setAppointmentDuration(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ob-lang">Languages (comma-separated)</Label>
              <Input id="ob-lang" placeholder="English, Yoruba" value={languages} onChange={(e) => setLanguages(e.target.value)} />
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-4">
            <div>
              <Label className="mb-2 block">Services you offer</Label>
              <div className="flex flex-wrap gap-2">
                {SERVICE_CHIPS.slice(0, 12).map((service) => (
                  <button
                    key={service}
                    type="button"
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                      services.includes(service)
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-muted",
                    )}
                    onClick={() => toggleService(service)}
                  >
                    {service}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="ob-clinic">Clinic / practice name (optional)</Label>
                <Input id="ob-clinic" value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
              </div>
              <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="ob-street">Street address (optional)</Label>
                <Input id="ob-street" value={street} onChange={(e) => setStreet(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ob-city">City / LGA</Label>
                <Input id="ob-city" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ob-state">State</Label>
                <select
                  id="ob-state"
                  className="border-input bg-background h-8 w-full rounded-lg border px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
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

        {step === 2 ? (
          <div className="grid gap-3">
            <p className="text-muted-foreground text-sm">Toggle days on and set a single session window (HH:MM).</p>
            {daySlots.map((row) => (
              <div
                key={row.dayOfWeek}
                className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <Switch
                    id={`day-${row.dayOfWeek}`}
                    checked={row.isAvailable}
                    onCheckedChange={(v) => updateDay(row.dayOfWeek, { isAvailable: v === true })}
                  />
                  <Label htmlFor={`day-${row.dayOfWeek}`} className="font-medium">
                    {row.label}
                  </Label>
                </div>
                {row.isAvailable ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      type="time"
                      className="w-32"
                      value={row.startTime}
                      onChange={(e) => updateDay(row.dayOfWeek, { startTime: e.target.value })}
                    />
                    <span className="text-muted-foreground text-sm">to</span>
                    <Input
                      type="time"
                      className="w-32"
                      value={row.endTime}
                      onChange={(e) => updateDay(row.dayOfWeek, { endTime: e.target.value })}
                    />
                  </div>
                ) : (
                  <span className="text-muted-foreground text-sm">Unavailable</span>
                )}
              </div>
            ))}
            {!step2Ok ? <p className="text-destructive text-xs">Enable at least one day with valid times (HH:MM).</p> : null}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-3 text-sm">
            <div className="rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-semibold uppercase">Profile</p>
              <p className="mt-1 whitespace-pre-wrap">{bio || "—"}</p>
              <p className="text-muted-foreground mt-2">
                Fee: ₦{consultationFee} · Slot: {appointmentDuration} min · Languages: {languages}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-semibold uppercase">Services & location</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {services.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
              <p className="text-muted-foreground mt-2">
                {[clinicName, street, city, state].filter(Boolean).join(", ") || "—"}
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-semibold uppercase">Availability</p>
              <ul className="mt-2 list-inside list-disc space-y-1">
                {daySlots
                  .filter((d) => d.isAvailable)
                  .map((d) => (
                    <li key={d.dayOfWeek}>
                      {d.label}: {d.startTime} – {d.endTime}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-wrap justify-between gap-2 border-t pt-6">
        <Button disabled={step === 0} type="button" variant="outline" onClick={goBack}>
          <ChevronLeft className="size-4" />
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button disabled={!canGoNext} type="button" onClick={goNext}>
            Continue
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button disabled={isSubmitting} type="button" onClick={submit}>
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving…
              </>
            ) : (
              "Finish onboarding"
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
