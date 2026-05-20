"use client";

import { ChevronLeft, ChevronRight, Loader2, MessageCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { formatNaira } from "@/lib/utils";
import { BRAND } from "@/lib/constants";

export type PublicServiceItem = {
  id: string;
  name: string;
  duration: number;
  price: number;
  description?: string;
};

const STEPS = ["Visit type", "Date", "Time", "Your details", "Confirm"] as const;

function addMinutesToTime(start: string, minutes: number) {
  const [h, m] = start.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

type Selection =
  | { kind: "item"; id: string; name: string; duration: number; price: number }
  | { kind: "legacy"; name: string; duration: number };

type BookingFormProps = {
  doctorId: string;
  doctorSlug: string;
  doctorDisplayName: string;
  doctorPhone?: string;
  appointmentDuration: number;
  serviceItems: PublicServiceItem[];
  legacyServiceLabels: string[];
};

export function BookingForm({
  doctorId,
  doctorSlug,
  doctorDisplayName,
  doctorPhone,
  appointmentDuration,
  serviceItems,
  legacyServiceLabels,
}: BookingFormProps) {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const selections = useMemo(() => {
    const fromItems: Selection[] = serviceItems.map((s) => ({
      kind: "item" as const,
      id: s.id,
      name: s.name,
      duration: s.duration,
      price: s.price,
    }));
    const fromLegacy: Selection[] = legacyServiceLabels.map((name) => ({
      kind: "legacy" as const,
      name,
      duration: appointmentDuration,
    }));
    if (fromItems.length > 0) return fromItems;
    if (fromLegacy.length > 0) return fromLegacy;
    return [{ kind: "legacy" as const, name: "General consultation", duration: appointmentDuration }];
  }, [serviceItems, legacyServiceLabels, appointmentDuration]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const selected = selections[selectedIdx] ?? selections[0];

  const [appointmentDate, setAppointmentDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const endTime = useMemo(
    () => addMinutesToTime(startTime, selected?.duration ?? appointmentDuration),
    [startTime, selected, appointmentDuration],
  );

  const progress = ((step + 1) / STEPS.length) * 100;

  const appUrl = BRAND.appUrl.replace(/\/$/, "");
  const whatsappDigits = doctorPhone?.replace(/\D/g, "") ?? "";
  const whatsappHref =
    whatsappDigits.length >= 10
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello ${doctorDisplayName}, I'd like to book a visit via Clintra (${appUrl}/d/${doctorSlug}).`)}`
      : "";

  const reasonText = useMemo(() => {
    const base = selected?.name ?? "Visit";
    const extra = notes.trim();
    const combined = extra ? `${base} — ${extra}` : `${base} — Booking request`;
    return combined.length >= 4 ? combined : `${base} — Consultation`;
  }, [selected, notes]);

  const canNext = () => {
    if (step === 0) return Boolean(selected);
    if (step === 1) return appointmentDate.length >= 8;
    if (step === 2) return startTime.length >= 4;
    if (step === 3) return firstName.trim().length >= 2 && lastName.trim().length >= 2 && phone.trim().length >= 10;
    return true;
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const response = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          appointmentDate,
          startTime,
          endTime,
          reason: reasonText,
          notes: notes.trim() || undefined,
          isNewPatient: true,
        }),
      });
      const result = (await response.json()) as { success: boolean; error?: string; message?: string };
      if (!response.ok || !result.success) {
        toast.error(result.error ?? "Unable to request booking.");
        return;
      }
      toast.success(result.message ?? "Booking requested.");
      setStep(0);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="border-border shadow-card">
      <CardHeader className="space-y-3">
        <div>
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">Book visit</p>
          <CardTitle className="font-display text-2xl">Request an appointment</CardTitle>
          <CardDescription>Step {step + 1} of {STEPS.length} — {STEPS[step]}</CardDescription>
        </div>
        <Progress value={progress}>
          <div className="flex w-full items-center gap-2">
            <ProgressLabel>Progress</ProgressLabel>
            <ProgressValue />
          </div>
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
        {whatsappHref ? (
          <ButtonLink href={whatsappHref} target="_blank" rel="noreferrer" variant="outline" size="sm" className="w-fit gap-2">
            <MessageCircle className="size-4" />
            WhatsApp {doctorDisplayName}
          </ButtonLink>
        ) : null}
      </CardHeader>
      <Separator />
      <CardContent className="pt-6">
        {step === 0 ? (
          <div className="grid gap-2">
            <Label>What would you like to book?</Label>
            <div className="grid gap-2">
              {selections.map((s, i) => (
                <button
                  key={`${s.kind}-${s.kind === "item" ? s.id : s.name}`}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={`rounded-lg border p-3 text-left text-sm transition-colors ${
                    selectedIdx === i
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background hover:bg-muted/50"
                  }`}
                >
                  <span className="font-semibold">{s.name}</span>
                  <span className="text-muted-foreground mt-1 block">
                    {s.duration} min
                    {s.kind === "item" ? ` · ${formatNaira(s.price)}` : ""}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-2">
            <Label htmlFor="book-date">Preferred date</Label>
            <Input id="book-date" required type="date" value={appointmentDate} onChange={(e) => setAppointmentDate(e.target.value)} />
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-2">
            <Label htmlFor="book-start">Start time</Label>
            <Input id="book-start" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <p className="text-muted-foreground text-sm">
              Ends at {endTime} ({selected?.duration ?? appointmentDuration} min)
            </p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="fn">First name</Label>
              <Input id="fn" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ln">Last name</Label>
              <Input id="ln" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="ph">Phone</Label>
              <Input id="ph" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="em">Email (optional)</Label>
              <Input id="em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="grid gap-3 text-sm">
            <p>
              <strong>Visit:</strong> {selected?.name}
            </p>
            <p>
              <strong>When:</strong> {appointmentDate || "—"} · {startTime} – {endTime}
            </p>
            <p>
              <strong>Patient:</strong> {firstName} {lastName}
            </p>
            <p>
              <strong>Phone:</strong> {phone}
            </p>
            {email ? (
              <p>
                <strong>Email:</strong> {email}
              </p>
            ) : null}
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-wrap justify-between gap-2 border-t pt-6">
        <Button disabled={step === 0} type="button" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))}>
          <ChevronLeft className="size-4" />
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button disabled={!canNext()} type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
            Continue
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button disabled={submitting || !canNext()} type="button" onClick={submit}>
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Submit request"
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
