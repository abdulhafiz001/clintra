import { addDays, format, isSameDay, startOfWeek } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, List } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard/appointment-status";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getTenantScope } from "@/lib/auth/scope";
import { parseCalendarDate } from "@/lib/appointments/slot-time";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { cn } from "@/lib/utils";

type CalendarProps = { searchParams: Promise<{ date?: string; view?: string }> };

export default async function DoctorCalendarPage({ searchParams }: CalendarProps) {
  const scope = await getTenantScope();
  await connectToDatabase();
  const params = await searchParams;
  const view = params.view === "day" ? "day" : "week";
  const anchor = (params.date ? parseCalendarDate(params.date) : null) ?? parseCalendarDate(format(new Date(), "yyyy-MM-dd"))!;
  const start = view === "day" ? anchor : startOfWeek(anchor, { weekStartsOn: 1 });
  const dayCount = view === "day" ? 1 : 7;
  const end = addDays(start, dayCount);
  const today = new Date();
  const step = view === "day" ? 1 : 7;
  const queryFor = (date: Date) => `?date=${format(date, "yyyy-MM-dd")}&view=${view}`;

  const list = scope.doctorId
    ? await Appointment.find({
        doctorId: scope.doctorId,
        appointmentDate: { $gte: start, $lt: end },
      })
        .sort({ appointmentDate: 1, startTime: 1 })
        .lean()
    : [];

  const byDay = new Map<string, typeof list>();
  for (let i = 0; i < dayCount; i++) {
    const d = addDays(start, i);
    byDay.set(format(d, "yyyy-MM-dd"), []);
  }
  for (const a of list) {
    const key = format(new Date(a.appointmentDate), "yyyy-MM-dd");
    const arr = byDay.get(key);
    if (arr) arr.push(a);
  }

  const weekTotal = list.length;

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="inline-flex rounded-full bg-[#1a6fd4]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1a6fd4]">
            Calendar
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
            My schedule
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {view === "day"
              ? format(start, "EEEE, MMM d, yyyy")
              : `${format(start, "MMM d")} – ${format(addDays(start, 6), "MMM d, yyyy")}`}{" "}
            · {weekTotal} {weekTotal === 1 ? "visit" : "visits"} scheduled
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink
            href={`/dashboard/doctor/calendar${queryFor(addDays(start, -step))}`}
            variant="outline"
            size="icon"
            className="size-11 rounded-xl border-slate-200 bg-white"
          >
            <ChevronLeft className="size-4" />
          </ButtonLink>
          <ButtonLink
            href="/dashboard/doctor/calendar"
            variant="outline"
            className="h-11 rounded-xl border-slate-200 bg-white px-4 text-xs font-bold hover:bg-slate-50"
          >
            Today
          </ButtonLink>
          <ButtonLink
            href={`/dashboard/doctor/calendar${queryFor(addDays(start, step))}`}
            variant="outline"
            size="icon"
            className="size-11 rounded-xl border-slate-200 bg-white"
          >
            <ChevronRight className="size-4" />
          </ButtonLink>
          <ButtonLink
            href={`/dashboard/doctor/calendar${queryFor(start)}&view=${view === "day" ? "week" : "day"}`}
            variant="outline"
            className="h-11 rounded-xl border-slate-200 bg-white px-4 text-xs font-bold hover:bg-slate-50"
          >
            {view === "day" ? "Week view" : "Day view"}
          </ButtonLink>
          <ButtonLink
            href="/dashboard/doctor/appointments"
            variant="outline"
            className="h-11 rounded-xl border-slate-200 bg-white px-4 text-xs font-bold hover:bg-slate-50"
          >
            <List className="size-4" />
            Open list view
          </ButtonLink>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from(byDay.entries()).map(([dayKey, appts]) => {
          const dayDate = new Date(`${dayKey}T12:00:00`);
          const isToday = isSameDay(dayDate, today);

          return (
            <Card
              key={dayKey}
              className={cn(
                "overflow-hidden rounded-2xl border shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md",
                isToday ? "border-[#00c9a7]/30 bg-[#00c9a7]/5" : "border-slate-100 bg-white",
              )}
            >
              <div
                className={cn(
                  "border-b px-4 py-3",
                  isToday ? "border-[#00c9a7]/20 bg-[#00c9a7]/10" : "border-slate-100 bg-slate-50/50",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {format(dayDate, "EEEE")}
                    </p>
                    <p className="font-display text-lg font-extrabold text-slate-900">
                      {format(dayDate, "MMM d")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {view === "week" ? (
                      <ButtonLink
                        href={`/dashboard/doctor/calendar?date=${dayKey}&view=day`}
                        variant="ghost"
                        size="xs"
                        className="px-1.5 text-[10px] font-bold text-[#1a6fd4]"
                      >
                        Day
                      </ButtonLink>
                    ) : null}
                    {isToday ? (
                      <span className="rounded-full bg-[#00c9a7] px-2.5 py-0.5 text-[10px] font-bold text-[#1a2b5f]">
                        Today
                      </span>
                    ) : (
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-slate-100">
                        {appts.length} {appts.length === 1 ? "visit" : "visits"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <CardContent className="space-y-2.5 p-3">
                {appts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-3 py-8 text-center">
                    <CalendarDays className="size-8 text-slate-300" />
                    <p className="mt-2 text-xs font-semibold text-slate-500">No visits scheduled</p>
                  </div>
                ) : (
                  appts.map((a) => (
                    <div
                      key={String(a._id)}
                      className="rounded-xl border border-slate-100 bg-white p-3 text-sm shadow-sm transition-all hover:border-[#1a6fd4]/20"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900">{a.patientName}</p>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="size-3.5 text-[#1a6fd4]" />
                            {a.startTime} – {a.endTime}
                          </p>
                        </div>
                        <StatusBadge status={a.status} />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="text-sm text-slate-500">
        Need to adjust your hours?{" "}
        <Link className="font-semibold text-[#1a6fd4] hover:underline" href="/dashboard/doctor/availability">
          Update availability
        </Link>
      </p>
    </section>
  );
}
