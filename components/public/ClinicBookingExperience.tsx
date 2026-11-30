"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Calendar, Sparkles, X } from "lucide-react";
import { ClinicBookingDrawer } from "@/components/public/ClinicBookingDrawer";
import type { ClinicBookingDoctor } from "@/components/public/clinic-booking-types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BookingContextValue = {
  openBooking: () => void;
};

const BookingContext = createContext<BookingContextValue>({
  openBooking: () => {},
});

export function useClinicBooking() {
  return useContext(BookingContext);
}

type ClinicBookingExperienceProps = {
  clinicName: string;
  clinicSlug: string;
  clinicLogo?: string;
  doctors: ClinicBookingDoctor[];
  children: ReactNode;
};

export function ClinicBookingExperience({
  clinicName,
  clinicSlug,
  clinicLogo,
  doctors,
  children,
}: ClinicBookingExperienceProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [promptOpen, setPromptOpen] = useState(false);
  const [promptDismissed, setPromptDismissed] = useState(false);
  const [fabVisible, setFabVisible] = useState(false);
  const promptTimerRef = useRef<number | null>(null);

  const storageKey = `clintra-clinic-booking-${clinicSlug}`;

  const openBooking = useCallback(() => {
    if (promptTimerRef.current) {
      window.clearTimeout(promptTimerRef.current);
      promptTimerRef.current = null;
    }
    setPromptOpen(false);
    setSheetOpen(true);
    setFabVisible(true);
  }, []);

  useEffect(() => {
    const dismissed = sessionStorage.getItem(storageKey);
    if (dismissed === "1") {
      setFabVisible(true);
      return;
    }

    promptTimerRef.current = window.setTimeout(() => {
      setPromptOpen(true);
    }, 10_000);

    return () => {
      if (promptTimerRef.current) window.clearTimeout(promptTimerRef.current);
    };
  }, [storageKey]);

  const dismissPrompt = () => {
    setPromptOpen(false);
    setPromptDismissed(true);
    setFabVisible(true);
    sessionStorage.setItem(storageKey, "1");
  };

  return (
    <BookingContext.Provider value={{ openBooking }}>
      {children}

      <div className="fixed right-4 bottom-4 z-50 flex max-w-sm flex-col items-end gap-3 sm:right-6 sm:bottom-6">
        {promptOpen && !promptDismissed ? (
          <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.12)] animate-[slideIn_0.4s_ease-out]">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-[#f8fafc] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-2xl bg-[#1a6fd4]/15 text-[#1a6fd4]">
                  <Sparkles className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Ready to visit?</p>
                  <p className="text-xs text-slate-500">Book an appointment in under a minute.</p>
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
                Would you like to schedule a visit at{" "}
                <span className="font-semibold text-slate-900">{clinicName}</span>? Pick a time and send your
                request — we&apos;ll confirm shortly.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  onClick={openBooking}
                  className="h-11 flex-1 rounded-xl bg-[#00c9a7] text-xs font-bold text-[#1a2b5f] hover:bg-[#00b395]"
                >
                  <Calendar className="size-4" />
                  Book a visit
                </Button>
                <Button variant="outline" onClick={dismissPrompt} className="h-11 flex-1 rounded-xl border-slate-200 text-xs font-bold">
                  Maybe later
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {(fabVisible || promptDismissed) && !promptOpen ? (
          <button
            type="button"
            onClick={openBooking}
            className="group flex items-center gap-2 rounded-full border border-[#00c9a7]/25 bg-white px-4 py-3 shadow-[0_12px_30px_rgba(0,201,167,0.18)] transition-all hover:scale-[1.03] hover:border-[#00c9a7]/40 active:scale-[0.98]"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-[#00c9a7] text-[#1a2b5f] transition-transform group-hover:rotate-6">
              <Calendar className="size-5" />
            </span>
            <span className="pr-1 text-left">
              <span className="block text-xs font-bold text-slate-900">Book a visit</span>
              <span className="block text-[10px] font-semibold text-[#1a6fd4]">Quick & easy</span>
            </span>
          </button>
        ) : null}
      </div>

      <ClinicBookingDrawer
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        clinicName={clinicName}
        clinicLogo={clinicLogo}
        doctors={doctors}
      />
    </BookingContext.Provider>
  );
}

export function ClinicBookVisitButton({ className }: { className?: string }) {
  const { openBooking } = useClinicBooking();
  return (
    <Button
      onClick={openBooking}
      className={cn(
        "h-12 rounded-xl bg-[#00c9a7] px-6 text-sm font-bold text-[#1a2b5f] shadow-sm transition-all hover:scale-[1.02] hover:bg-[#00b395] active:scale-[0.98]",
        className,
      )}
    >
      <Calendar className="size-4" />
      Book a visit
    </Button>
  );
}
