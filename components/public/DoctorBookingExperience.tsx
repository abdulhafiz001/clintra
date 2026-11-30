"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Calendar, MessageCircle, Sparkles, X } from "lucide-react";
import { DoctorBookingDrawer } from "./DoctorBookingDrawer";
import type { PublicServiceItem } from "@/components/booking/PublicBookingForm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BookingContextValue = {
  openBooking: () => void;
};

const BookingContext = createContext<BookingContextValue>({
  openBooking: () => {},
});

export function useDoctorBooking() {
  return useContext(BookingContext);
}

type DoctorBookingExperienceProps = {
  doctorId: string;
  doctorSlug: string;
  doctorDisplayName: string;
  doctorPhone?: string;
  doctorPhoto?: string;
  doctorSpecialty?: string;
  appointmentDuration: number;
  serviceItems: PublicServiceItem[];
  legacyServiceLabels: string[];
  children: ReactNode;
};

export function DoctorBookingExperience({
  doctorId,
  doctorSlug,
  doctorDisplayName,
  doctorPhone,
  doctorPhoto,
  doctorSpecialty = "General Practitioner",
  appointmentDuration,
  serviceItems,
  legacyServiceLabels,
  children,
}: DoctorBookingExperienceProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const [fabVisible, setFabVisible] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const promptTimerRef = useRef<number | null>(null);

  const storageKey = `clintra-booking-prompt-${doctorSlug}`;

  const openBooking = useCallback(() => {
    console.log(`[DoctorBookingExperience] Booking drawer opened for doctor: ${doctorDisplayName}`);
    if (promptTimerRef.current) {
      window.clearTimeout(promptTimerRef.current);
      promptTimerRef.current = null;
    }
    setPromptOpen(false);
    setSheetOpen(true);
    setFabVisible(true);
  }, [doctorDisplayName]);

  useEffect(() => {
    const dismissed = sessionStorage.getItem(storageKey);
    if (dismissed === "1") {
      console.log(`[DoctorBookingExperience] Booking prompt was previously dismissed for: ${doctorSlug}`);
      setFabVisible(true);
      return;
    }

    console.log(`[DoctorBookingExperience] Scheduling friendly booking prompt in 10s for doctor: ${doctorSlug}`);
    promptTimerRef.current = window.setTimeout(() => {
      console.log(`[DoctorBookingExperience] Friendly booking prompt triggered for doctor: ${doctorSlug}`);
      setPromptOpen(true);
    }, 10_000);

    return () => {
      if (promptTimerRef.current) window.clearTimeout(promptTimerRef.current);
    };
  }, [storageKey, doctorSlug]);

  const dismissPrompt = () => {
    console.log(`[DoctorBookingExperience] User dismissed booking prompt for: ${doctorSlug}`);
    setPromptOpen(false);
    setPromptDismissed(true);
    setFabVisible(true);
    sessionStorage.setItem(storageKey, "1");
  };

  return (
    <BookingContext.Provider value={{ openBooking }}>
      {children}

      {/* Friendly floating prompt — appears after 10 seconds */}
      <div
        className={cn(
          "fixed right-4 bottom-4 z-50 flex max-w-sm flex-col items-end gap-3 sm:right-6 sm:bottom-6",
          "transition-all duration-500",
        )}
      >
        {chatOpen ? (
          <div className="flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.16)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-slate-900">Care assistant</p>
                <p className="text-[11px] text-slate-500">Ask about visits and booking</p>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close care assistant"
              >
                <X className="size-4" />
              </button>
            </div>
            <iframe
              src={`/embed/chat/${doctorSlug}`}
              title={`Care assistant for ${doctorDisplayName}`}
              className="min-h-0 flex-1 border-0"
            />
          </div>
        ) : null}

        {promptOpen && !promptDismissed ? (
          <div className="animate-[slideIn_0.4s_ease-out] w-full max-w-sm overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.12)]">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-[#f8fafc] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-2xl bg-[#00c9a7]/15 text-[#00a893]">
                  <Sparkles className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Need an appointment?</p>
                  <p className="text-xs text-slate-500">We&apos;re here to help you book quickly.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={dismissPrompt}
                className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="space-y-4 px-5 py-4">
              <p className="text-sm leading-relaxed text-slate-600">
                Hi there! Would you like to schedule a visit with{" "}
                <span className="font-semibold text-slate-900">{doctorDisplayName}</span>? It only
                takes a minute to pick a time and send your request.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  onClick={openBooking}
                  className="h-11 flex-1 rounded-xl bg-[#00c9a7] text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
                >
                  <Calendar className="size-4" />
                  Book a visit
                </Button>
                <Button
                  variant="outline"
                  onClick={dismissPrompt}
                  className="h-11 flex-1 rounded-xl border-slate-200 text-xs font-bold"
                >
                  Maybe later
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setChatOpen((current) => !current)}
          className="flex items-center gap-2 rounded-full border border-[#00c9a7]/25 bg-white px-3 py-2.5 shadow-[0_12px_30px_rgba(0,201,167,0.16)] transition-all hover:scale-[1.03]"
          aria-label={chatOpen ? "Close care assistant" : "Open care assistant"}
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-[#00c9a7] text-white">
            <MessageCircle className="size-4" />
          </span>
          <span className="pr-1 text-left">
            <span className="block text-xs font-bold text-slate-900">Care assistant</span>
            <span className="block text-[10px] font-semibold text-[#00a893]">Ask a question</span>
          </span>
        </button>

        {/* Persistent FAB after dismiss or for quick re-open */}
        {(fabVisible || promptDismissed) && !promptOpen ? (
          <button
            type="button"
            onClick={openBooking}
            className="group flex items-center gap-2 rounded-full border border-[#1a6fd4]/20 bg-white px-4 py-3 shadow-[0_12px_30px_rgba(26,111,212,0.18)] transition-all hover:scale-[1.03] hover:border-[#1a6fd4]/40 active:scale-[0.98]"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-[#1a6fd4] text-white transition-transform group-hover:rotate-6">
              <Calendar className="size-5" />
            </span>
            <span className="pr-1 text-left">
              <span className="block text-xs font-bold text-slate-900">Book a visit</span>
              <span className="block text-[10px] font-semibold text-[#1a6fd4]">Quick & easy</span>
            </span>
          </button>
        ) : null}
      </div>

      <DoctorBookingDrawer
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        doctorId={doctorId}
        doctorSlug={doctorSlug}
        doctorDisplayName={doctorDisplayName}
        doctorPhone={doctorPhone}
        doctorPhoto={doctorPhoto}
        doctorSpecialty={doctorSpecialty}
        appointmentDuration={appointmentDuration}
        serviceItems={serviceItems}
        legacyServiceLabels={legacyServiceLabels}
      />
    </BookingContext.Provider>
  );
}

export function BookVisitButton({ className }: { className?: string }) {
  const { openBooking } = useDoctorBooking();

  return (
    <Button
      onClick={openBooking}
      className={cn(
        "h-12 rounded-xl bg-[#1a6fd4] px-6 text-sm font-bold text-white shadow-sm transition-all hover:scale-[1.02] hover:bg-[#155bb5] active:scale-[0.98]",
        className,
      )}
    >
      <Calendar className="size-4" />
      Book a visit
    </Button>
  );
}

export function BookVisitLinkButton({ className }: { className?: string }) {
  const { openBooking } = useDoctorBooking();

  return (
    <button
      type="button"
      onClick={openBooking}
      className={cn(
        "inline-flex items-center gap-2 text-sm font-bold text-[#1a6fd4] transition-colors hover:text-[#155bb5]",
        className,
      )}
    >
      <MessageCircle className="size-4" />
      Schedule your appointment
    </button>
  );
}

export function InteractiveServiceCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { openBooking } = useDoctorBooking();
  return (
    <div
      onClick={openBooking}
      className={cn("cursor-pointer", className)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openBooking();
        }
      }}
    >
      {children}
    </div>
  );
}
