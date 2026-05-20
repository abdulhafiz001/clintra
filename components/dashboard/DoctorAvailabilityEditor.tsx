"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { z } from "zod";
import { availabilitySchema } from "@/lib/validations/dashboard";

const DAY_META = [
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

type AvailIn = { dayOfWeek: number; isAvailable?: boolean; slots: { startTime: string; endTime: string }[] };

function normalizeDays(initial: AvailIn[]): DaySlotState[] {
  return DAY_META.map((d) => {
    const found = initial.find((a) => a.dayOfWeek === d.dayOfWeek);
    const slot = found?.slots?.[0];
    const open = found ? found.isAvailable !== false && Boolean(slot) : d.dayOfWeek >= 1 && d.dayOfWeek <= 5;
    return {
      dayOfWeek: d.dayOfWeek,
      label: d.label,
      isAvailable: open,
      startTime: slot?.startTime ?? (d.dayOfWeek === 5 ? "09:00" : "09:00"),
      endTime: slot?.endTime ?? (d.dayOfWeek === 5 ? "14:00" : "15:00"),
    };
  });
}

export function DoctorAvailabilityEditor({
  initialAvailability,
  initialBlockedDates,
}: {
  initialAvailability: AvailIn[];
  initialBlockedDates: { date: string; reason: string }[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [daySlots, setDaySlots] = useState<DaySlotState[]>(() => normalizeDays(initialAvailability));

  const [blockedRows, setBlockedRows] = useState(() =>
    initialBlockedDates.map((b, i) => ({
      key: `b-${i}-${b.date}`,
      date: b.date,
      reason: b.reason ?? "",
    })),
  );
  const [newBlockDate, setNewBlockDate] = useState("");
  const [newBlockReason, setNewBlockReason] = useState("");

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

  const updateDay = (dayOfWeek: number, patch: Partial<Pick<DaySlotState, "isAvailable" | "startTime" | "endTime">>) => {
    setDaySlots((rows) => rows.map((r) => (r.dayOfWeek === dayOfWeek ? { ...r, ...patch } : r)));
  };

  const addBlocked = () => {
    if (!newBlockDate) {
      toast.error("Pick a date to block.");
      return;
    }
    setBlockedRows((rows) => [
      ...rows,
      { key: `b-${Date.now()}`, date: newBlockDate, reason: newBlockReason.trim() },
    ]);
    setNewBlockDate("");
    setNewBlockReason("");
  };

  const removeBlocked = (key: string) => {
    setBlockedRows((rows) => rows.filter((r) => r.key !== key));
  };

  const save = async () => {
    const probe = z.object({ availability: z.array(availabilitySchema).min(1) }).safeParse({
      availability: availabilityPayload,
    });
    if (!probe.success) {
      toast.error(probe.error.issues[0]?.message ?? "Invalid schedule.");
      return;
    }

    const blockedDates = blockedRows.map((r) => ({
      date: new Date(`${r.date}T12:00:00.000Z`),
      reason: r.reason || undefined,
    }));

    setSaving(true);
    try {
      const res = await fetch("/api/doctors/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availability: availabilityPayload, blockedDates }),
      });
      const json = (await res.json()) as { success?: boolean; error?: string; message?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error ?? "Could not save schedule.");
        return;
      }
      toast.success(json.message ?? "Availability updated.");
      router.refresh();
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-border shadow-card">
      <CardHeader>
        <CardTitle className="font-display text-xl">Weekly hours</CardTitle>
        <CardDescription>Turn days on or off and set one session window per day (24h times).</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-3">
          {daySlots.map((row) => (
            <div
              key={row.dayOfWeek}
              className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <Switch
                  id={`av-${row.dayOfWeek}`}
                  checked={row.isAvailable}
                  onCheckedChange={(v) => updateDay(row.dayOfWeek, { isAvailable: v === true })}
                />
                <Label htmlFor={`av-${row.dayOfWeek}`} className="font-medium">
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
        </div>

        <div className="rounded-lg border p-4">
          <h3 className="font-display text-sm font-semibold">Blocked dates</h3>
          <p className="text-muted-foreground mt-1 text-sm">Patients cannot book on these days.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="grid gap-2">
              <Label htmlFor="block-date">Date</Label>
              <Input id="block-date" type="date" value={newBlockDate} onChange={(e) => setNewBlockDate(e.target.value)} />
            </div>
            <div className="grid grow gap-2">
              <Label htmlFor="block-reason">Reason (optional)</Label>
              <Input
                id="block-reason"
                placeholder="Conference, leave, etc."
                value={newBlockReason}
                onChange={(e) => setNewBlockReason(e.target.value)}
              />
            </div>
            <Button type="button" variant="secondary" onClick={addBlocked}>
              Add
            </Button>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {blockedRows.length === 0 ? (
              <li className="text-muted-foreground">No blocked dates.</li>
            ) : (
              blockedRows.map((r) => (
                <li key={r.key} className="flex flex-wrap items-center justify-between gap-2 border-b py-2 last:border-0">
                  <span>
                    <strong>{r.date}</strong>
                    {r.reason ? ` — ${r.reason}` : ""}
                  </span>
                  <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => removeBlocked(r.key)}>
                    Remove
                  </Button>
                </li>
              ))
            )}
          </ul>
        </div>

        <Button type="button" disabled={saving || availabilityPayload.length === 0} onClick={save}>
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save availability"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
