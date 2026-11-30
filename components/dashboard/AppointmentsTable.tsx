"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Calendar, Clock, MoreHorizontal, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/shared/ToastProvider";
import {
  APPOINTMENT_STATUSES,
  StatusBadge,
  statusFilterClass,
} from "@/components/dashboard/appointment-status";

type Appt = {
  _id: string;
  patientName: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  type?: string;
};

export function AppointmentsTable({ initial }: { initial: Appt[] }) {
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState<string>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    let list = rows;
    if (tab !== "all") list = list.filter((a) => a.status === tab);
    if (q.trim()) {
      const l = q.toLowerCase();
      list = list.filter((a) => a.patientName.toLowerCase().includes(l));
    }
    return list;
  }, [rows, tab, q]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: rows.length };
    for (const s of APPOINTMENT_STATUSES) {
      if (s === "all") continue;
      map[s] = rows.filter((r) => r.status === s).length;
    }
    return map;
  }, [rows]);

  async function patchStatus(id: string, status: Appt["status"]) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not update this appointment.");
      return;
    }
    toast.success("Appointment updated.");
    setRows((prev) => prev.map((r) => (r._id === id ? { ...r, status } : r)));
  }

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#00c9a7]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#00a893]">
            Appointments
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            Your bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review, confirm, and manage every patient visit from one place.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm">
          <Users className="size-5 text-[#1a6fd4]" />
          <div>
            <p className="text-xs font-bold text-slate-400">Total bookings</p>
            <p className="text-lg font-extrabold text-slate-900 tabular-nums">{rows.length}</p>
          </div>
        </div>
      </div>

      <Card className="overflow-hidden rounded-3xl border-slate-100 shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/40 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="h-11 rounded-xl border-slate-200 bg-white pl-10"
                placeholder="Search by patient name…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {APPOINTMENT_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={statusFilterClass(tab === s)}
                  onClick={() => setTab(s)}
                >
                  {s === "all" ? "All" : s.replace("_", " ")}
                  <span className="ml-1.5 tabular-nums opacity-70">({counts[s] ?? 0})</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Calendar className="size-12 text-slate-300" />
              <p className="mt-4 text-sm font-semibold text-slate-700">No appointments here yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                When patients book with you, their visits will show up in this list.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <div
                  key={a._id}
                  className="flex flex-col gap-4 p-5 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#1a6fd4]/10 text-sm font-bold text-[#1a6fd4]">
                      {a.patientName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{a.patientName}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3.5 text-[#00c9a7]" />
                          {format(new Date(a.appointmentDate), "EEE, MMM d, yyyy")}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3.5 text-[#1a6fd4]" />
                          {a.startTime} – {a.endTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end">
                    <StatusBadge status={a.status} />
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:border-[#1a6fd4]/30 hover:bg-[#1a6fd4]/5 hover:text-[#1a6fd4]"
                        aria-label="Appointment actions"
                      >
                        <MoreHorizontal className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => patchStatus(a._id, "confirmed")}>
                          Confirm visit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => patchStatus(a._id, "completed")}>
                          Mark completed
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => patchStatus(a._id, "no_show")}>
                          Mark no show
                        </DropdownMenuItem>
                        <DropdownMenuItem variant="destructive" onClick={() => patchStatus(a._id, "cancelled")}>
                          Cancel visit
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
