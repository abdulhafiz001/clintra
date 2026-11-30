"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock, Loader2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ManagedBooking = {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  reason: string;
  doctorName: string;
};

type Mode = "view" | "reschedule";

export function ManageBookingClient({ token }: { token: string }) {
  const [booking, setBooking] = useState<ManagedBooking | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mode, setMode] = useState<Mode>("view");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/public/booking-manage/${token}`);
        const json = (await res.json()) as { success?: boolean; data?: ManagedBooking; error?: string };
        if (!active) return;
        if (!res.ok || !json.data) {
          setError(json.error ?? "We could not find this booking.");
          return;
        }
        setBooking(json.data);
        setDate(json.data.appointmentDate.slice(0, 10));
        setTime(json.data.startTime);
      } catch {
        if (active) setError("Network error. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [token]);

  async function submit(action: "cancel" | "reschedule") {
    if (action === "reschedule" && (!date || !time)) {
      setError("Choose a new date and time.");
      return;
    }
    if (action === "cancel" && !window.confirm("Cancel this appointment?")) return;

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/public/booking-manage/${token}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "cancel" ? { action } : { action, appointmentDate: date, startTime: time }),
      });
      const json = (await res.json()) as { success?: boolean; message?: string; error?: string };
      if (!res.ok || !json.success) {
        setError(json.error ?? "We could not update this booking.");
        return;
      }
      setNotice(json.message ?? "Booking updated.");
      setMode("view");
      const refresh = await fetch(`/api/public/booking-manage/${token}`);
      const refreshed = (await refresh.json()) as { data?: ManagedBooking };
      if (refreshed.data) setBooking(refreshed.data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-3xl border border-slate-100 bg-white">
        <Loader2 className="size-6 animate-spin text-[#00a893]" />
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="rounded-3xl border border-red-100 bg-red-50 p-8 text-center">
        <p className="font-semibold text-red-700">{error}</p>
        <p className="mt-2 text-sm text-red-600">Check the link in your reminder email or contact the clinic.</p>
      </div>
    );
  }

  if (!booking) return null;

  const cancelled = booking.status === "cancelled";
  const completed = booking.status === "completed";

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#00a893]">Appointment</p>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-[#1a2b5f]">Manage your booking</h1>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-600">
            {booking.status}
          </span>
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50/70 p-5 text-sm">
          <p className="inline-flex items-center gap-2 font-semibold text-slate-800">
            <UserRound className="size-4 text-[#1a6fd4]" />
            {booking.patientName}
          </p>
          <p className="inline-flex items-center gap-2 text-slate-700">
            <CalendarDays className="size-4 text-[#00a893]" />
            {new Date(booking.appointmentDate).toLocaleDateString("en-NG", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <p className="inline-flex items-center gap-2 text-slate-700">
            <Clock className="size-4 text-[#00a893]" />
            {booking.startTime} – {booking.endTime} with {booking.doctorName}
          </p>
          {booking.reason ? <p className="text-slate-500">Reason: {booking.reason}</p> : null}
        </div>

        {notice ? <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{notice}</p> : null}
        {error ? <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}

        {cancelled || completed ? (
          <p className="mt-6 text-sm text-slate-500">This booking can no longer be changed.</p>
        ) : mode === "reschedule" ? (
          <div className="mt-6 grid gap-4 rounded-2xl border border-slate-100 p-5">
            <div className="grid gap-2">
              <Label htmlFor="manage-date">New date</Label>
              <Input id="manage-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="manage-time">New time (HH:MM)</Label>
              <Input id="manage-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void submit("reschedule")} disabled={busy} className="rounded-xl bg-[#00c9a7] text-[#1a2b5f]">
                {busy ? <Loader2 className="size-4 animate-spin" /> : null}
                Save new time
              </Button>
              <Button variant="outline" onClick={() => setMode("view")} disabled={busy} className="rounded-xl">
                Back
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setMode("reschedule")} className="rounded-xl">
              Reschedule
            </Button>
            <Button
              variant="outline"
              onClick={() => void submit("cancel")}
              disabled={busy}
              className="rounded-xl border-red-200 text-red-600 hover:bg-red-50"
            >
              Cancel appointment
            </Button>
          </div>
        )}
      </section>

      <aside className="rounded-3xl border border-[#00a893]/20 bg-[#00a893]/5 p-6 sm:p-8">
        <h2 className="font-display text-lg font-bold text-[#1a2b5f]">Need help?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          This link is private to you. If you cannot make the change, contact the clinic directly and they can update
          the booking on your behalf.
        </p>
      </aside>
    </div>
  );
}
