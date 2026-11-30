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
} from "lucide-react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn, formatNaira } from "@/lib/utils";
import type { ClinicBookingDoctor } from "@/components/public/clinic-booking-types";
import {
  validateBookingContact,
  type BookingContactErrors,
} from "@/lib/validations/contact-fields";

const BASE_STEPS = [
  { key: "service", label: "Visit" },
  { key: "date", label: "Date" },
  { key: "time", label: "Time" },
  { key: "details", label: "Details" },
  { key: "confirm", label: "Confirm" },
] as const;

const DOCTOR_STEP = { key: "doctor", label: "Doctor" } as const;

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

type ClinicBookingDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clinicName: string;
  clinicLogo?: string;
  doctors: ClinicBookingDoctor[];
};

export function ClinicBookingDrawer({
  open,
  onOpenChange,
  clinicName,
  clinicLogo,
  doctors,
}: ClinicBookingDrawerProps) {
  const toast = useToast();
  const hasDoctorStep = doctors.length > 1;
  const steps = useMemo(
    () => (hasDoctorStep ? [DOCTOR_STEP, ...BASE_STEPS] : [...BASE_STEPS]),
    [hasDoctorStep],
  );

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [selectedDoctorIdx, setSelectedDoctorIdx] = useState(0);

  const selectedDoctor = doctors[selectedDoctorIdx] ?? doctors[0];
  const stepKey = steps[step]?.key;

  const selections = useMemo(() => {
    if (!selectedDoctor) return [];
    const { serviceItems, legacyServiceLabels, appointmentDuration } = selectedDoctor;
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
  }, [selectedDoctor]);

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
    () =>
      addMinutesToTime(
        startTime,
        selected?.duration ?? selectedDoctor?.appointmentDuration ?? 30,
      ),
    [startTime, selected, selectedDoctor],
  );

  const doctorDisplayName = selectedDoctor
    ? `Dr. ${selectedDoctor.firstName} ${selectedDoctor.lastName}`
    : "Your doctor";

  const whatsappDigits = selectedDoctor?.phone?.replace(/\D/g, "") ?? "";
  const whatsappHref =
    whatsappDigits.length >= 10
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello, I'd like to book at ${clinicName} via Clintra.`)}`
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
    if (stepKey === "doctor") return Boolean(selectedDoctor);
    if (stepKey === "service") return Boolean(selected);
    if (stepKey === "date") return appointmentDate.length >= 8;
    if (stepKey === "time") return startTime.length >= 4;
    if (stepKey === "details") return contactValidation.valid;
    return true;
  };

  const goNext = () => {
    if (stepKey === "details") {
      if (!contactValidation.valid) {
        setContactErrors(contactValidation.errors);
        toast.error("Please check your contact details before continuing.");
        return;
      }
      setContactErrors({});
    }
    setStep((s) => Math.min(steps.length - 1, s + 1));
  };

  const selectDoctor = (idx: number) => {
    console.log(`[ClinicBookingDrawer] Doctor selected: ${doctors[idx]?.firstName} ${doctors[idx]?.lastName}`);
    setSelectedDoctorIdx(idx);
    setSelectedIdx(0);
  };

  const resetForm = () => {
    setBookingSuccess(false);
    setStep(0);
    setSelectedDoctorIdx(0);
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
    if (!selectedDoctor) {
      toast.error("Please choose a doctor to continue.");
      return;
    }

    const contactCheck = validateBookingContact({ firstName, lastName, phone, email });
    if (!contactCheck.valid) {
      setContactErrors(contactCheck.errors);
      setStep(steps.findIndex((s) => s.key === "details"));
      toast.error("Please check your contact details before sending.");
      return;
    }

    console.log(`[ClinicBookingDrawer] Submitting booking for doctorId: ${selectedDoctor.id}`);
    setSubmitting(true);
    try {
      const response = await fetch("/api/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctorId: selectedDoctor.id,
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
      const result = (await response.json()) as { success: boolean; error?: string };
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="flex w-full flex-col gap-0 overflow-hidden border-l border-slate-200 p-0 sm:max-w-[520px]"
      >
        {/* Premium header */}
        <div className="relative shrink-0 border-b border-slate-800 bg-[#0f172a] px-6 pb-5 pt-6 text-white">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 rounded-xl p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <ChevronRight className="size-5 rotate-180" />
          </button>

          <div className="flex items-start gap-4 pr-10">
            {clinicLogo ? (
              <div className="shrink-0 overflow-hidden rounded-2xl border border-slate-700 bg-white p-1.5">
                <Image src={clinicLogo} alt="" width={52} height={52} className="size-[52px] object-contain" />
              </div>
            ) : (
              <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#00c9a7]/15 text-[#00c9a7]">
                <Stethoscope className="size-7" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-widest text-[#00c9a7] uppercase">Book a visit</p>
              <h2 className="mt-1 truncate font-display text-xl font-extrabold text-white">{clinicName}</h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                <span className="inline-flex size-1.5 rounded-full bg-[#1a6fd4]" />
                {doctorDisplayName}
              </p>
            </div>
          </div>

          {!bookingSuccess ? (
            <div className="mt-6 flex gap-1">
              {steps.map((s, i) => {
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
                        active ? "text-white" : done ? "text-[#00c9a7]" : "text-slate-500",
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

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto bg-[#f8fafc] px-6 py-6">
          {bookingSuccess ? (
            <div className="flex flex-col items-center px-2 py-8 text-center animate-[slideIn_0.35s_ease-out]">
              <div className="relative mb-6">
                <div className="absolute inset-0 rounded-full bg-[#00c9a7]/25 blur-2xl" />
                <div className="relative flex size-24 items-center justify-center rounded-full bg-white shadow-lg ring-4 ring-[#00c9a7]/20">
                  <CalendarCheck className="size-12 text-[#00a893]" />
                </div>
              </div>
              <h3 className="font-display text-2xl font-extrabold text-slate-900">You&apos;re all set!</h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
                Your visit at <span className="font-semibold text-slate-800">{clinicName}</span> was sent successfully.
                Please wait for the clinic to confirm your appointment.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#1a6fd4]/20 bg-[#1a6fd4]/10 px-4 py-2.5 text-xs font-bold text-[#1a6fd4]">
                <Sparkles className="size-3.5" />
                We&apos;ll let you know once it&apos;s confirmed
              </div>
              <Button
                type="button"
                onClick={resetForm}
                className="mt-8 h-12 w-full max-w-xs rounded-2xl bg-[#00c9a7] text-sm font-bold text-[#1a2b5f] shadow-sm hover:bg-[#00b395] active:scale-[0.98]"
              >
                Book another visit
              </Button>
            </div>
          ) : (
            <div className="animate-[slideIn_0.25s_ease-out]">
              <div className="mb-5">
                <h3 className="font-display text-lg font-bold text-slate-900">{steps[step]?.label}</h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  {stepKey === "doctor" && "Choose who you'd like to see"}
                  {stepKey === "service" && "Pick the type of visit you need"}
                  {stepKey === "date" && "Choose your preferred day"}
                  {stepKey === "time" && "Select a time that works for you"}
                  {stepKey === "details" && "Tell us how to reach you"}
                  {stepKey === "confirm" && "Review everything before sending"}
                </p>
              </div>

              {stepKey === "doctor" ? (
                <div className="grid gap-3">
                  {doctors.map((doctor, i) => {
                    const isSelected = selectedDoctorIdx === i;
                    return (
                      <button
                        key={doctor.id}
                        type="button"
                        onClick={() => selectDoctor(i)}
                        className={cn(
                          "group flex items-center gap-4 rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                          isSelected
                            ? "border-[#00c9a7] shadow-[0_8px_24px_rgba(0,201,167,0.15)] ring-2 ring-[#00c9a7]/20"
                            : "border-slate-200 hover:border-[#1a6fd4]/30",
                        )}
                      >
                        {doctor.photo ? (
                          <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-slate-100">
                            <Image
                              src={doctor.photo}
                              alt=""
                              width={48}
                              height={48}
                              className="size-12 object-cover"
                            />
                          </div>
                        ) : (
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#1a6fd4]/10 text-xs font-extrabold text-[#1a6fd4]">
                            {doctor.firstName[0]}
                            {doctor.lastName[0]}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-slate-900">
                            Dr. {doctor.firstName} {doctor.lastName}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-slate-500">{doctor.specialty}</p>
                        </div>
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                            isSelected
                              ? "border-[#00c9a7] bg-[#00c9a7]"
                              : "border-slate-200 group-hover:border-[#1a6fd4]/40",
                          )}
                        >
                          {isSelected ? <span className="size-2 rounded-full bg-[#1a2b5f]" /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {stepKey === "service" ? (
                <div className="grid gap-3">
                  {selections.map((s, i) => (
                    <button
                      key={`${s.kind}-${s.kind === "item" ? s.id : s.name}`}
                      type="button"
                      onClick={() => setSelectedIdx(i)}
                      className={cn(
                        "group rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                        selectedIdx === i
                          ? "border-[#00c9a7] shadow-[0_8px_24px_rgba(0,201,167,0.15)] ring-2 ring-[#00c9a7]/20"
                          : "border-slate-200 hover:border-[#1a6fd4]/30",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">{s.name}</p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Clock className="size-3.5 text-[#1a6fd4]" />
                            {s.duration} minutes
                            {s.kind === "item" ? (
                              <span className="font-bold text-[#00a893]"> · {formatNaira(s.price)}</span>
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

              {stepKey === "date" ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <Label htmlFor="clinic-book-date" className="text-sm font-semibold text-slate-800">
                    Preferred date
                  </Label>
                  <Input
                    id="clinic-book-date"
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="mt-3 h-12 rounded-xl border-slate-200 text-base"
                  />
                </div>
              ) : null}

              {stepKey === "time" ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <Label htmlFor="clinic-book-time" className="text-sm font-semibold text-slate-800">
                    Start time
                  </Label>
                  <Input
                    id="clinic-book-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="mt-3 h-12 rounded-xl border-slate-200 text-base"
                  />
                  <p className="mt-3 rounded-xl bg-[#1a6fd4]/5 px-3 py-2 text-xs font-semibold text-[#1a6fd4]">
                    Visit ends at {endTime} · {selected?.duration ?? selectedDoctor?.appointmentDuration ?? 30} min total
                  </p>
                </div>
              ) : null}

              {stepKey === "details" ? (
                <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="clinic-fn">First name</Label>
                      <Input
                        id="clinic-fn"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value);
                          if (contactErrors.firstName) setContactErrors((c) => ({ ...c, firstName: undefined }));
                        }}
                        aria-invalid={Boolean(contactErrors.firstName)}
                        className="h-11 rounded-xl"
                        placeholder="Your first name"
                      />
                      {contactErrors.firstName ? (
                        <p className="text-destructive text-xs font-medium">{contactErrors.firstName}</p>
                      ) : null}
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="clinic-ln">Last name</Label>
                      <Input
                        id="clinic-ln"
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value);
                          if (contactErrors.lastName) setContactErrors((c) => ({ ...c, lastName: undefined }));
                        }}
                        aria-invalid={Boolean(contactErrors.lastName)}
                        className="h-11 rounded-xl"
                        placeholder="Your last name"
                      />
                      {contactErrors.lastName ? (
                        <p className="text-destructive text-xs font-medium">{contactErrors.lastName}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="clinic-ph">Phone number</Label>
                    <Input
                      id="clinic-ph"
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
                  <div className="grid gap-2">
                    <Label htmlFor="clinic-em">Email (optional)</Label>
                    <Input
                      id="clinic-em"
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
                  <div className="grid gap-2">
                    <Label htmlFor="clinic-notes">Anything we should know? (optional)</Label>
                    <Textarea
                      id="clinic-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="rounded-xl"
                      placeholder="Symptoms, preferences, or questions..."
                    />
                  </div>
                </div>
              ) : null}

              {stepKey === "confirm" ? (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
                    <p className="text-xs font-bold tracking-wide text-[#1a6fd4] uppercase">Your booking summary</p>
                  </div>
                  <dl className="divide-y divide-slate-100 text-sm">
                    {[
                      ["Doctor", doctorDisplayName],
                      ["Visit", selected?.name],
                      ["Date", appointmentDate || "—"],
                      ["Time", `${startTime} – ${endTime}`],
                      ["Patient", `${firstName} ${lastName}`.trim() || "—"],
                      ["Phone", phone || "—"],
                      ...(email ? [["Email", email] as const] : []),
                    ].map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4 px-5 py-3.5">
                        <dt className="text-slate-500">{label}</dt>
                        <dd className="text-right font-semibold text-slate-900">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}

              {whatsappHref && stepKey === "service" ? (
                <ButtonLink
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  variant="outline"
                  className="mt-4 h-11 w-full rounded-2xl border-slate-200 text-xs font-bold hover:border-[#1a6fd4]/30 hover:bg-[#1a6fd4]/5"
                >
                  <MessageCircle className="size-4 text-[#1a6fd4]" />
                  Prefer WhatsApp? Message the clinic
                </ButtonLink>
              ) : null}
            </div>
          )}
        </div>

        {/* Sticky footer */}
        {!bookingSuccess ? (
          <div className="shrink-0 border-t border-slate-200 bg-white px-6 py-4 shadow-[0_-8px_30px_rgba(0,0,0,0.04)]">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="h-12 flex-1 rounded-2xl border-slate-200 text-sm font-bold hover:bg-slate-50"
              >
                <ChevronLeft className="size-4" />
                Back
              </Button>
              {step < steps.length - 1 ? (
                <Button
                  type="button"
                  disabled={!canNext()}
                  onClick={goNext}
                  className="h-12 flex-[1.4] rounded-2xl bg-[#00c9a7] text-sm font-bold text-[#1a2b5f] shadow-sm hover:bg-[#00b395] active:scale-[0.98] disabled:opacity-50"
                >
                  Continue
                  <ChevronRight className="size-4" />
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={submitting || !canNext()}
                  onClick={submit}
                  className="h-12 flex-[1.4] rounded-2xl bg-[#1a6fd4] text-sm font-bold text-white shadow-sm hover:bg-[#155bb5] active:scale-[0.98] disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    "Send request"
                  )}
                </Button>
              )}
            </div>
            <p className="mt-3 text-center text-[10px] font-medium text-slate-400">
              Step {step + 1} of {steps.length} · Secure booking via Clintra
            </p>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
