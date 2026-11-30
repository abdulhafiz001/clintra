"use client";

import { CalendarCheck, ChevronLeft, ChevronRight, Loader2, MessageCircle, Sparkles } from "lucide-react";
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
import { cn } from "@/lib/utils";
import {
  validateBookingContact,
  type BookingContactErrors,
} from "@/lib/validations/contact-fields";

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
  variant?: "card" | "drawer";
};

export function BookingForm({
  doctorId,
  doctorSlug,
  doctorDisplayName,
  doctorPhone,
  appointmentDuration,
  serviceItems,
  legacyServiceLabels,
  variant = "card",
}: BookingFormProps) {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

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
  const [contactErrors, setContactErrors] = useState<BookingContactErrors>({});

  const endTime = useMemo(
    () => addMinutesToTime(startTime, selected?.duration ?? appointmentDuration),
    [startTime, selected, appointmentDuration],
  );

  const progress = ((step + 1) / STEPS.length) * 100;
  const isDrawer = variant === "drawer";

  const appUrl = BRAND.appUrl.replace(/\/$/, "");
  const whatsappDigits = doctorPhone?.replace(/\D/g, "") ?? "";
  const whatsappHref =
    whatsappDigits.length >= 10
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello ${doctorDisplayName}, I'd like to book a visit via Clintra (${appUrl}/doctor/${doctorSlug}).`)}`
      : "";

  const reasonText = useMemo(() => {
    const base = selected?.name ?? "Visit";
    const extra = notes.trim();
    const combined = extra ? `${base} — ${extra}` : `${base} — Booking request`;
    return combined.length >= 4 ? combined : `${base} — Consultation`;
  }, [selected, notes]);

  const contactValidation = useMemo(
    () => validateBookingContact({ firstName, lastName, phone, email }),
    [firstName, lastName, phone, email],
  );

  const canNext = () => {
    if (step === 0) return Boolean(selected);
    if (step === 1) return appointmentDate.length >= 8;
    if (step === 2) return startTime.length >= 4;
    if (step === 3) return contactValidation.valid;
    return true;
  };

  const goNext = () => {
    if (step === 3) {
      if (!contactValidation.valid) {
        setContactErrors(contactValidation.errors);
        toast.error("Please check your contact details before continuing.");
        return;
      }
      setContactErrors({});
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const resetForm = () => {
    setBookingSuccess(false);
    setStep(0);
    setSelectedIdx(0);
    setAppointmentDate("");
    setStartTime("09:00");
    setFirstName("");
    setLastName("");
    setPhone("");
    setEmail("");
    setNotes("");
    setContactErrors({});
  };

  const submit = async () => {
    const contactCheck = validateBookingContact({ firstName, lastName, phone, email });
    if (!contactCheck.valid) {
      setContactErrors(contactCheck.errors);
      setStep(3);
      toast.error("Please check your contact details before sending.");
      return;
    }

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
      setBookingSuccess(true);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (bookingSuccess) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center text-center animate-[slideIn_0.35s_ease-out]",
          isDrawer ? "px-2 py-10" : "rounded-3xl border border-slate-100 bg-white p-10 shadow-card",
        )}
      >
        <div className="relative mb-6">
          <div className="absolute inset-0 rounded-full bg-[#00c9a7]/20 blur-xl" />
          <div className="relative flex size-20 items-center justify-center rounded-full bg-[#00c9a7]/15 ring-4 ring-[#00c9a7]/10">
            <CalendarCheck className="size-10 text-[#00a893]" />
          </div>
        </div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900">Request sent!</h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
          Your appointment with{" "}
          <span className="font-semibold text-slate-800">{doctorDisplayName}</span> was submitted
          successfully. Please wait for the doctor to confirm your visit.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1a6fd4]/10 px-4 py-2 text-xs font-bold text-[#1a6fd4]">
          <Sparkles className="size-3.5" />
          We&apos;ll notify you once it&apos;s confirmed
        </div>
        <Button
          type="button"
          onClick={resetForm}
          className="mt-8 h-11 rounded-xl bg-[#00c9a7] px-6 text-sm font-bold text-[#1a2b5f] hover:bg-[#00b395] active:scale-[0.98]"
        >
          Book another appointment
        </Button>
      </div>
    );
  }

  return (
    <Card
      className={cn(
        isDrawer ? "border-0 bg-transparent shadow-none" : "border-border shadow-card",
      )}
    >
      <CardHeader className={cn("space-y-3", isDrawer && "px-0 pt-0")}>
        <div>
          <p className="text-sm font-semibold tracking-wide text-[#00a893] uppercase">Book visit</p>
          <CardTitle className="font-display text-2xl text-slate-900">Request an appointment</CardTitle>
          <CardDescription>
            Step {step + 1} of {STEPS.length} — {STEPS[step]}
          </CardDescription>
        </div>
        <Progress value={progress}>
          <div className="flex w-full items-center gap-2">
            <ProgressLabel>Progress</ProgressLabel>
            <ProgressValue />
          </div>
          <ProgressTrack>
            <ProgressIndicator className="bg-[#00c9a7]" />
          </ProgressTrack>
        </Progress>
        {whatsappHref ? (
          <ButtonLink
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            variant="outline"
            size="sm"
            className="w-fit gap-2 rounded-xl border-slate-200 hover:border-[#1a6fd4]/30 hover:bg-[#1a6fd4]/5"
          >
            <MessageCircle className="size-4 text-[#1a6fd4]" />
            WhatsApp {doctorDisplayName}
          </ButtonLink>
        ) : null}
      </CardHeader>
      {!isDrawer ? <Separator /> : null}
      <CardContent className={cn("pt-6", isDrawer && "px-0")}>
        {step === 0 ? (
          <div className="grid gap-2">
            <Label>What would you like to book?</Label>
            <div className="grid gap-2">
              {selections.map((s, i) => (
                <button
                  key={`${s.kind}-${s.kind === "item" ? s.id : s.name}`}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={cn(
                    "rounded-xl border p-4 text-left text-sm transition-all hover:-translate-y-0.5",
                    selectedIdx === i
                      ? "border-[#00c9a7]/40 bg-[#00c9a7]/10 shadow-sm"
                      : "border-slate-100 bg-white hover:border-[#1a6fd4]/20 hover:bg-slate-50/80",
                  )}
                >
                  <span className="font-semibold text-slate-900">{s.name}</span>
                  <span className="mt-1 block text-slate-500">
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
            <Input
              id="book-date"
              required
              type="date"
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="h-11 rounded-xl"
            />
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-2">
            <Label htmlFor="book-start">Start time</Label>
            <Input
              id="book-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="h-11 rounded-xl"
            />
            <p className="text-sm text-slate-500">
              Ends at {endTime} ({selected?.duration ?? appointmentDuration} min)
            </p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="fn">First name</Label>
              <Input
                id="fn"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (contactErrors.firstName) setContactErrors((c) => ({ ...c, firstName: undefined }));
                }}
                aria-invalid={Boolean(contactErrors.firstName)}
                className="h-11 rounded-xl"
              />
              {contactErrors.firstName ? (
                <p className="text-destructive text-xs font-medium">{contactErrors.firstName}</p>
              ) : null}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ln">Last name</Label>
              <Input
                id="ln"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (contactErrors.lastName) setContactErrors((c) => ({ ...c, lastName: undefined }));
                }}
                aria-invalid={Boolean(contactErrors.lastName)}
                className="h-11 rounded-xl"
              />
              {contactErrors.lastName ? (
                <p className="text-destructive text-xs font-medium">{contactErrors.lastName}</p>
              ) : null}
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="ph">Phone</Label>
              <Input
                id="ph"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (contactErrors.phone) setContactErrors((c) => ({ ...c, phone: undefined }));
                }}
                aria-invalid={Boolean(contactErrors.phone)}
                className="h-11 rounded-xl"
                placeholder="08012345678"
              />
              {contactErrors.phone ? (
                <p className="text-destructive text-xs font-medium">{contactErrors.phone}</p>
              ) : null}
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="em">Email (optional)</Label>
              <Input
                id="em"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (contactErrors.email) setContactErrors((c) => ({ ...c, email: undefined }));
                }}
                aria-invalid={Boolean(contactErrors.email)}
                className="h-11 rounded-xl"
                placeholder="you@email.com"
              />
              {contactErrors.email ? (
                <p className="text-destructive text-xs font-medium">{contactErrors.email}</p>
              ) : null}
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="rounded-xl" />
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="grid gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-5 text-sm">
            <p>
              <strong className="text-slate-700">Visit:</strong> {selected?.name}
            </p>
            <p>
              <strong className="text-slate-700">When:</strong> {appointmentDate || "—"} · {startTime} – {endTime}
            </p>
            <p>
              <strong className="text-slate-700">Patient:</strong> {firstName} {lastName}
            </p>
            <p>
              <strong className="text-slate-700">Phone:</strong> {phone}
            </p>
            {email ? (
              <p>
                <strong className="text-slate-700">Email:</strong> {email}
              </p>
            ) : null}
          </div>
        ) : null}
      </CardContent>
      <CardFooter
        className={cn(
          "flex flex-wrap justify-between gap-2 border-t pt-6",
          isDrawer && "border-slate-100 px-0",
        )}
      >
        <Button
          disabled={step === 0}
          type="button"
          variant="outline"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="rounded-xl"
        >
          <ChevronLeft className="size-4" />
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            disabled={!canNext()}
            type="button"
            onClick={goNext}
            className="rounded-xl bg-[#00c9a7] text-[#1a2b5f] hover:bg-[#00b395]"
          >
            Continue
            <ChevronRight className="size-4" />
          </Button>
        ) : (
          <Button
            disabled={submitting || !canNext()}
            type="button"
            onClick={submit}
            className="rounded-xl bg-[#00c9a7] text-[#1a2b5f] hover:bg-[#00b395]"
          >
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
