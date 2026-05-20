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
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@/components/ui/progress";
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

      toast.success(result.message ?? "Clinic profile completed.");
      router.push("/dashboard/clinic");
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
            {step === 0 && "Describe your facility and where patients can find you."}
            {step === 1 && "Select the services patients can book with you."}
            {step === 2 && "Set recurring hours for your front desk and booking page."}
            {step === 3 && "Confirm details before entering the clinic dashboard."}
          </CardDescription>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="pt-6">
        {step === 0 ? (
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="co-desc">Clinic description (min 20 characters)</Label>
              <Textarea
                id="co-desc"
                className="min-h-28"
                placeholder="Describe your clinic."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              {!step0Ok && description.length > 0 && description.trim().length < 20 ? (
                <p className="text-destructive text-xs">Description must be at least 20 characters.</p>
              ) : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="co-street">Street address</Label>
                <Input id="co-street" value={street} onChange={(e) => setStreet(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="co-city">City / LGA</Label>
                <Input id="co-city" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="co-state">State</Label>
                <select
                  id="co-state"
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
              <div className="grid gap-2">
                <Label htmlFor="co-web">Website (optional)</Label>
                <Input id="co-web" placeholder="https://example.com" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div>
            <Label className="mb-2 block">Services</Label>
            <div className="flex flex-wrap gap-2">
              {SERVICE_CHIPS.map((service) => (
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
        ) : null}

        {step === 2 ? (
          <div className="grid gap-3">
            {workingHours.map((row) => (
              <div
                key={row.day}
                className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <Switch
                    id={`closed-${row.day}`}
                    checked={!row.isClosed}
                    onCheckedChange={(v) => updateHour(row.day, { isClosed: v !== true })}
                  />
                  <Label htmlFor={`closed-${row.day}`} className="w-28 font-medium">
                    {row.day}
                  </Label>
                </div>
                {row.isClosed ? (
                  <span className="text-muted-foreground text-sm">Closed</span>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      type="time"
                      className="w-32"
                      value={row.openTime}
                      onChange={(e) => updateHour(row.day, { openTime: e.target.value })}
                    />
                    <span className="text-muted-foreground text-sm">to</span>
                    <Input
                      type="time"
                      className="w-32"
                      value={row.closeTime}
                      onChange={(e) => updateHour(row.day, { closeTime: e.target.value })}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-3 text-sm">
            <div className="rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-semibold uppercase">Profile</p>
              <p className="mt-1 whitespace-pre-wrap">{description || "—"}</p>
              <p className="text-muted-foreground mt-2">
                {street}, {city}, {state}
              </p>
              {website ? (
                <p className="text-muted-foreground mt-1">
                  Website: {website}
                </p>
              ) : null}
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-semibold uppercase">Services</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {services.map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-muted-foreground text-xs font-semibold uppercase">Hours</p>
              <ul className="mt-2 space-y-1">
                {workingHours.map((w) => (
                  <li key={w.day}>
                    <strong className="text-foreground">{w.day}:</strong>{" "}
                    {w.isClosed ? "Closed" : `${w.openTime} – ${w.closeTime}`}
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
