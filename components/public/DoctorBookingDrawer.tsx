"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MessageCircle,
  Sparkles,
  Stethoscope,
  ShieldCheck,
  User,
} from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn, formatNaira } from "@/lib/utils";
import type { PublicServiceItem } from "@/components/booking/PublicBookingForm";
import {
  validateBookingContact,
  type BookingContactErrors,
} from "@/lib/validations/contact-fields";

const STEPS = [
  { key: "service", label: "Service" },
  { key: "date", label: "Date" },
  { key: "time", label: "Time" },
  { key: "details", label: "Details" },
  { key: "confirm", label: "Confirm" },
] as const;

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

type DoctorBookingDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorId: string;
  doctorSlug: string;
  doctorDisplayName: string;
  doctorPhone?: string;
  doctorPhoto?: string;
  doctorSpecialty: string;
  appointmentDuration: number;
  serviceItems: PublicServiceItem[];
  legacyServiceLabels: string[];
};

export function DoctorBookingDrawer({
  open,
  onOpenChange,
  doctorId,
  doctorSlug,
  doctorDisplayName,
  doctorPhone,
  doctorPhoto,
  doctorSpecialty,
  appointmentDuration,
  serviceItems,
  legacyServiceLabels,
}: DoctorBookingDrawerProps) {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Form selections computation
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

  const whatsappDigits = doctorPhone?.replace(/\D/g, "") ?? "";
  const whatsappHref =
    whatsappDigits.length >= 10
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello, I'd like to book an appointment with ${doctorDisplayName} via Clintra.`)}`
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

  const handleStepChange = (nextStep: number) => {
    if (nextStep > step && step === 3) {
      if (!contactValidation.valid) {
        setContactErrors(contactValidation.errors);
        toast.error("Please check your contact details before continuing.");
        console.log(`[DoctorBookingDrawer] Contact validation failed on step 3`);
        return;
      }
      setContactErrors({});
    }
    console.log(`[DoctorBookingDrawer] Step changed from ${step} to ${nextStep} for doctor: ${doctorSlug}`);
    setStep(nextStep);
  };

  const resetForm = () => {
    console.log(`[DoctorBookingDrawer] Resetting booking form to initial state`);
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
      console.log(`[DoctorBookingDrawer] Contact validation failed on submit`);
      return;
    }

    console.log(`[DoctorBookingDrawer] Submitting booking request to API for doctorId: ${doctorId}`);
    setSubmitting(true);
    try {
      const payload = {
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
      };

      const response = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { success: boolean; error?: string };
      
      if (!response.ok || !result.success) {
        console.error(`[DoctorBookingDrawer] Booking failed with error: ${result.error ?? "Unknown API Error"}`);
        toast.error(result.error ?? "Unable to request booking.");
        return;
      }

      console.log(`[DoctorBookingDrawer] Booking requested successfully for ${firstName} ${lastName}`);
      setBookingSuccess(true);
    } catch (err) {
      console.error(`[DoctorBookingDrawer] Network or submission exception:`, err);
      toast.error("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex w-full flex-col gap-0 overflow-hidden border-l border-slate-200 p-0 sm:max-w-[620px]"
      >
        {/* Premium Header */}
        <div className="relative shrink-0 border-b border-slate-800 bg-[#1a2b5f] px-6 pb-5 pt-6 text-white">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 rounded-xl p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <ChevronRight className="size-5 rotate-180" />
          </button>

          <div className="flex items-start gap-4 pr-10">
            {doctorPhoto ? (
              <div className="shrink-0 overflow-hidden rounded-2xl border-2 border-[#00c9a7]/30 bg-white p-0.5 shadow-md">
                <Image src={doctorPhoto} alt="" width={54} height={54} className="size-[54px] rounded-xl object-cover" />
              </div>
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#00c9a7]/15 text-[#00c9a7] border border-[#00c9a7]/20">
                <User className="size-7" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold tracking-widest text-[#00c9a7] uppercase">Appointment Booking</p>
              <h2 className="mt-1 truncate font-display text-xl font-extrabold text-white">{doctorDisplayName}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#cbd5e1] font-semibold">
                <ShieldCheck className="size-4 text-[#00c9a7]" />
                {doctorSpecialty}
              </p>
            </div>
          </div>

          {!bookingSuccess ? (
            <div className="mt-6 flex gap-1">
              {STEPS.map((s, i) => {
                const active = i === step;
                const done = i < step;
                return (
                  <div key={s.key} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className={cn(
                        "h-1 w-full rounded-full transition-all duration-300",
                        done ? "bg-[#00c9a7]" : active ? "bg-[#1a6fd4]" : "bg-slate-700",
                      )}
                    />
                    <span
                      className={cn(
                        "text-[9px] font-bold tracking-wide uppercase transition-colors",
                        active ? "text-white" : done ? "text-[#00c9a7]" : "text-slate-400",
                      )}
                    >
                      {s.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto bg-[#f8fafc] px-6 py-6">
          {bookingSuccess ? (
            <div className="flex flex-col items-center px-2 py-8 text-center animate-[slideIn_0.35s_ease-out]">
              <div className="relative mb-6">
                <div className="absolute inset-0 rounded-full bg-[#00c9a7]/25 blur-2xl" />
                <div className="relative flex size-24 items-center justify-center rounded-full bg-white shadow-lg ring-4 ring-[#00c9a7]/20">
                  <CalendarCheck className="size-12 text-[#00a893]" />
                </div>
              </div>
              <h3 className="font-display text-2xl font-extrabold text-[#1a2b5f]">Request Submitted!</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
                Your appointment request with <span className="font-semibold text-[#1a2b5f]">{doctorDisplayName}</span> was submitted successfully. 
                Please wait while we review your details and confirm your visit.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#00c9a7]/20 bg-[#00c9a7]/5 px-4 py-2.5 text-xs font-bold text-[#00a893]">
                <Sparkles className="size-3.5" />
                Notification alerts will be sent to your mobile
              </div>
              <Button
                type="button"
                onClick={resetForm}
                className="mt-8 h-12 w-full max-w-xs rounded-2xl bg-[#1a6fd4] text-sm font-bold text-white shadow-sm hover:scale-[1.02] hover:bg-[#155bb5] active:scale-[0.98] transition-all duration-300"
              >
                Book another appointment
              </Button>
            </div>
          ) : (
            <div className="animate-[slideIn_0.25s_ease-out]">
              <div className="mb-5">
                <h3 className="font-display text-lg font-bold text-[#1a2b5f]">{STEPS[step].label}</h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  {step === 0 && "Pick the precise type of healthcare session you need"}
                  {step === 1 && "Choose your preferred clinical visit day"}
                  {step === 2 && "Select an available time slot for your appointment"}
                  {step === 3 && "Provide your contact info to complete the booking request"}
                  {step === 4 && "Review your service appointment summary before sending"}
                </p>
              </div>

              {step === 0 ? (
                <div className="grid gap-3">
                  {selections.map((s, i) => (
                    <button
                      key={`${s.kind}-${s.kind === "item" ? s.id : s.name}`}
                      type="button"
                      onClick={() => setSelectedIdx(i)}
                      className={cn(
                        "group rounded-2xl border bg-white p-4.5 text-left transition-all hover:scale-[1.01] hover:shadow-md",
                        selectedIdx === i
                          ? "border-[#00c9a7] shadow-[0_8px_24px_rgba(0,201,167,0.08)] ring-2 ring-[#00c9a7]/20"
                          : "border-slate-200 hover:border-[#1a6fd4]/30",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="font-extrabold text-[#1a2b5f] group-hover:text-[#00a893] transition-colors">{s.name}</p>
                          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
                            <Clock className="size-3.5 text-[#00c9a7]" />
                            {s.duration} minutes
                            {s.kind === "item" ? (
                              <span className="font-extrabold text-[#1a6fd4]"> · {formatNaira(s.price)}</span>
                            ) : null}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                            selectedIdx === i
                              ? "border-[#00c9a7] bg-[#00c9a7]"
                              : "border-slate-200 group-hover:border-[#1a6fd4]/40",
                          )}
                        >
                          {selectedIdx === i ? <span className="size-2 rounded-full bg-[#1a2b5f]" /> : null}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : null}

              {step === 1 ? (
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <Label htmlFor="doctor-book-date" className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                    Preferred date
                  </Label>
                  <Input
                    id="doctor-book-date"
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="mt-3 h-12 rounded-xl border-slate-200 text-base focus-visible:ring-[#00c9a7]/30"
                  />
                </div>
              ) : null}

              {step === 2 ? (
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-4">
                  <div>
                    <Label htmlFor="doctor-book-time" className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      Start time
                    </Label>
                    <Input
                      id="doctor-book-time"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="mt-3 h-12 rounded-xl border-slate-200 text-base focus-visible:ring-[#00c9a7]/30"
                    />
                  </div>
                  <div className="rounded-xl bg-[#1a6fd4]/5 px-4 py-3 text-xs font-bold text-[#1a6fd4] border border-[#1a6fd4]/10 flex items-center justify-between">
                    <span>Expected ending time:</span>
                    <span className="font-extrabold">{endTime} ({selected?.duration ?? appointmentDuration} mins)</span>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="grid gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="doctor-fn" className="text-xs font-extrabold text-slate-500">First Name</Label>
                      <Input
                        id="doctor-fn"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (contactErrors.firstName) setContactErrors((c) => ({ ...c, firstName: undefined }));
                        }}
                        aria-invalid={Boolean(contactErrors.firstName)}
                        className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#00c9a7]/30"
                        placeholder="e.g. John"
                      />
                      {contactErrors.firstName ? (
                        <p className="text-destructive text-xs font-medium">{contactErrors.firstName}</p>
                      ) : null}
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="doctor-ln" className="text-xs font-extrabold text-slate-500">Last Name</Label>
                      <Input
                        id="doctor-ln"
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          if (contactErrors.lastName) setContactErrors((c) => ({ ...c, lastName: undefined }));
                        }}
                        aria-invalid={Boolean(contactErrors.lastName)}
                        className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#00c9a7]/30"
                        placeholder="e.g. Smith"
                      />
                      {contactErrors.lastName ? (
                        <p className="text-destructive text-xs font-medium">{contactErrors.lastName}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="doctor-ph" className="text-xs font-extrabold text-slate-500">Phone Number</Label>
                    <Input
                      id="doctor-ph"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (contactErrors.phone) setContactErrors((c) => ({ ...c, phone: undefined }));
                      }}
                      aria-invalid={Boolean(contactErrors.phone)}
                      className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#00c9a7]/30"
                      placeholder="e.g. 08012345678"
                    />
                    {contactErrors.phone ? (
                      <p className="text-destructive text-xs font-medium">{contactErrors.phone}</p>
                    ) : null}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="doctor-em" className="text-xs font-extrabold text-slate-500">Email Address (Optional)</Label>
                    <Input
                      id="doctor-em"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (contactErrors.email) setContactErrors((c) => ({ ...c, email: undefined }));
                      }}
                      aria-invalid={Boolean(contactErrors.email)}
                      className="h-11 rounded-xl border-slate-200 focus-visible:ring-[#00c9a7]/30"
                      placeholder="e.g. john.smith@gmail.com"
                    />
                    {contactErrors.email ? (
                      <p className="text-destructive text-xs font-medium">{contactErrors.email}</p>
                    ) : null}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="doctor-notes" className="text-xs font-extrabold text-slate-500">Symptoms or Notes (Optional)</Label>
                    <Textarea
                      id="doctor-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="rounded-xl border-slate-200 focus-visible:ring-[#00c9a7]/30"
                      placeholder="Briefly state reason for booking, symptoms, or requirements..."
                    />
                  </div>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                  <div className="border-b border-slate-50 bg-[#f8fafc] px-5 py-3.5 flex items-center justify-between">
                    <p className="text-xs font-extrabold tracking-wide text-[#1a2b5f] uppercase">Appointment Summary</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#00c9a7]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#00a893]">
                      No Deposit Required
                    </span>
                  </div>
                  <dl className="divide-y divide-slate-50 text-sm">
                    {[
                      ["Healthcare Service", selected?.name],
                      ["Appointment Date", appointmentDate || "—"],
                      ["Appointment Time", `${startTime} – ${endTime}`],
                      ["Patient Name", `${firstName} ${lastName}`.trim() || "—"],
                      ["Mobile Contact", phone || "—"],
                      ...(email ? [["Email Address", email] as const] : []),
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4 px-5 py-4">
                        <dt className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">{label}</dt>
                        <dd className="text-right font-extrabold text-[#1a2b5f]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              {whatsappHref && step === 0 ? (
                <ButtonLink
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  className="mt-4 h-11 w-full rounded-2xl border-slate-200 text-xs font-bold hover:border-[#1a6fd4]/30 hover:bg-[#1a6fd4]/5 transition-all duration-300"
                >
                  <MessageCircle className="size-4 text-[#1a6fd4]" />
                  Prefer WhatsApp? Book via messenger
                </ButtonLink>
              ) : null}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        {!bookingSuccess ? (
          <div className="shrink-0 border-t border-slate-100 bg-white px-6 py-4.5 shadow-[0_-8px_30px_rgba(26,43,95,0.03)]">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={step === 0}
                onClick={() => handleStepChange(Math.max(0, step - 1))}
                className="h-12 flex-1 rounded-2xl border-slate-200 text-xs font-extrabold hover:bg-slate-50 transition-all active:scale-[0.98]"
              >
                <ChevronLeft className="size-4" />
                Back
              </Button>
              {step < STEPS.length - 1 ? (
                <Button
                  type="button"
                  disabled={!canNext()}
                  onClick={() => handleStepChange(Math.min(STEPS.length - 1, step + 1))}
                  className="h-12 flex-[1.4] rounded-2xl bg-[#00c9a7] text-xs font-extrabold text-[#1a2b5f] shadow-sm hover:scale-[1.02] hover:bg-[#00b395] active:scale-[0.98] disabled:opacity-50 transition-all duration-300"
                >
                  Continue
                  <ChevronRight className="size-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={submitting || !canNext()}
                  onClick={submit}
                  className="h-12 flex-[1.4] rounded-2xl bg-[#1a6fd4] text-xs font-extrabold text-white shadow-sm hover:scale-[1.02] hover:bg-[#155bb5] active:scale-[0.98] disabled:opacity-50 transition-all duration-300"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending Request…
                    </>
                  ) : (
                    "Confirm Booking"
                  )}
                </Button>
              )}
            </div>
            <p className="mt-3 text-center text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              Step {step + 1} of {STEPS.length} · Secure patient booking
            </p>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
