"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/shared/ToastProvider";
import { addMinutes } from "@/lib/appointments/slot-time";
import { cn } from "@/lib/utils";

type DoctorOption = { id: string; label: string; duration: number };
type Suggestion = { date: string; time: string; reason: string; score: number };

type Props = {
  doctors: DoctorOption[];
  onPick: (values: Record<string, string>) => void;
};

export function AiSlotSuggestions({ doctors, onPick }: Props) {
  const toast = useToast();
  const [doctorId, setDoctorId] = useState(doctors[0]?.id ?? "");
  const [timeOfDay, setTimeOfDay] = useState("morning");
  const [urgency, setUrgency] = useState("asap");
  const [appointmentType, setAppointmentType] = useState("routine_checkup");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    if (!doctorId) return;
    setLoading(true);
    try {
      const res = await fetch("/api/appointments/ai-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doctorId, preferences: { timeOfDay, urgency, appointmentType } }),
      });
      const json: { success?: boolean; data?: { suggestions?: Suggestion[] }; error?: string } = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Could not generate suggestions.");
        return;
      }
      setSuggestions(json.data?.suggestions ?? []);
    } catch {
      toast.error("Network error.");
    } finally {
      setLoading(false);
    }
  }

  function chooseSlot(suggestion: Suggestion) {
    const doctor = doctors.find((item) => item.id === doctorId);
    const endTime = addMinutes(suggestion.time, doctor?.duration ?? 30) ?? suggestion.time;
    onPick({ doctorId, appointmentDate: suggestion.date, startTime: suggestion.time, endTime });
    toast.success("Slot added to the appointment form.");
  }

  const selectClass = "rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-navy";

  return (
    <section className="rounded-2xl border border-[#1a6fd4]/15 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm font-bold text-navy">
          <Sparkles className="size-4 text-[#1a6fd4]" />
          AI slot suggestions
        </div>
        <select className={selectClass} value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.label}
            </option>
          ))}
        </select>
        <select className={selectClass} value={timeOfDay} onChange={(event) => setTimeOfDay(event.target.value)}>
          <option value="morning">Morning</option>
          <option value="afternoon">Afternoon</option>
          <option value="evening">Evening</option>
        </select>
        <select className={selectClass} value={urgency} onChange={(event) => setUrgency(event.target.value)}>
          <option value="asap">ASAP</option>
          <option value="this_week">This week</option>
          <option value="flexible">Flexible</option>
        </select>
        <select className={selectClass} value={appointmentType} onChange={(event) => setAppointmentType(event.target.value)}>
          <option value="routine_checkup">Routine checkup</option>
          <option value="first_visit">First visit</option>
          <option value="follow_up">Follow-up</option>
          <option value="emergency">Emergency</option>
        </select>
        <Button type="button" size="sm" onClick={load} disabled={loading || !doctorId}>
          {loading ? "Finding..." : "Find slots"}
        </Button>
      </div>

      {suggestions.length ? (
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {suggestions.map((suggestion) => (
            <button
              key={`${suggestion.date}-${suggestion.time}`}
              type="button"
              onClick={() => chooseSlot(suggestion)}
              className={cn(
                "rounded-xl border border-slate-200 bg-[#f8fafc] p-3 text-left transition hover:border-[#1a6fd4]/40 hover:bg-[#1a6fd4]/5",
              )}
            >
              <p className="text-xs font-bold text-navy">
                {suggestion.date} · {suggestion.time}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">{suggestion.reason}</p>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  );
}
