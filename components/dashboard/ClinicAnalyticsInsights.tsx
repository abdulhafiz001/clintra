"use client";

import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatsCard } from "@/components/shared/StatsCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  CalendarDays,
  CheckCircle,
  Clock,
  Percent,
  Stethoscope,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";

type Point = { date: string; count: number };

type ClinicAnalyticsInsightsProps = {
  series: Point[];
  totals: {
    scheduled: number;
    completed: number;
    cancelled: number;
    pending: number;
    confirmed: number;
    noShow: number;
    doctorCount: number;
    patientCount: number;
    completionRate: number;
    avgPerDay: string;
    pendingRate: number;
  };
  weekdayData: { day: string; count: number }[];
  statusData: { name: string; value: number; color: string }[];
  doctorBreakdown: { name: string; count: number }[];
};

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  background: "#ffffff",
  fontSize: 12,
};

function InsightCard({
  title,
  value,
  hint,
  icon,
  tone = "teal",
}: {
  title: string;
  value: string;
  hint: string;
  icon: ReactNode;
  tone?: "teal" | "blue" | "amber";
}) {
  const toneClass =
    tone === "blue"
      ? "border-[#1a6fd4]/15 bg-[#1a6fd4]/5"
      : tone === "amber"
        ? "border-amber-200/60 bg-amber-50/60"
        : "border-[#00c9a7]/20 bg-[#00c9a7]/5";

  return (
    <div className={cn("rounded-2xl border p-4", toneClass)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{hint}</p>
        </div>
        <div className="rounded-xl bg-white/80 p-2 text-slate-500">{icon}</div>
      </div>
    </div>
  );
}

export function ClinicAnalyticsInsights({
  series,
  totals,
  weekdayData,
  statusData,
  doctorBreakdown,
}: ClinicAnalyticsInsightsProps) {
  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div>
        <span className="inline-flex rounded-full bg-[#1a6fd4]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1a6fd4]">
          Analytics
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
          Clinic insights
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          How your clinic is performing across doctors, patients, and bookings over the last 30 days.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Total bookings" value={String(totals.scheduled)} icon={<CalendarDays className="size-4" />} />
        <StatsCard title="Doctors" value={String(totals.doctorCount)} icon={<Stethoscope className="size-4" />} />
        <StatsCard title="Patients" value={String(totals.patientCount)} icon={<Users className="size-4" />} />
        <StatsCard title="Completion rate" value={`${totals.completionRate}%`} icon={<Percent className="size-4" />} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <InsightCard
          title="Awaiting confirmation"
          value={String(totals.pending)}
          hint={`${totals.pendingRate}% of all bookings need action`}
          icon={<Clock className="size-5 text-amber-500" />}
          tone="amber"
        />
        <InsightCard
          title="Completed visits"
          value={String(totals.completed)}
          hint="Successfully finished appointments"
          icon={<CheckCircle className="size-5 text-[#00a893]" />}
        />
        <InsightCard
          title="Daily average"
          value={totals.avgPerDay}
          hint="Bookings per day this month"
          icon={<TrendingUp className="size-5 text-[#1a6fd4]" />}
          tone="blue"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-3xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-lg">Bookings over time</CardTitle>
            <CardDescription>All doctors combined — last 30 days</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="count" stroke="#00c9a7" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-lg">Status breakdown</CardTitle>
            <CardDescription>Where appointments stand today</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-3xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-lg">Busiest days</CardTitle>
            <CardDescription>Which weekdays get the most bookings</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekdayData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#1a6fd4" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-lg">Bookings by doctor</CardTitle>
            <CardDescription>Who is handling the most visits</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {doctorBreakdown.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">No doctor activity yet this month.</p>
            ) : (
              doctorBreakdown.map((row, i) => (
                <div key={row.name} className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#1a6fd4]/10 text-xs font-bold text-[#1a6fd4]">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-slate-800">{row.name}</span>
                      <span className="font-bold text-[#00a893]">{row.count}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#00c9a7] transition-all"
                        style={{
                          width: `${Math.max(8, (row.count / Math.max(...doctorBreakdown.map((d) => d.count), 1)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <InsightCard
          title="Cancelled"
          value={String(totals.cancelled)}
          hint="Visits that did not go ahead"
          icon={<XCircle className="size-5 text-red-500" />}
          tone="amber"
        />
        <InsightCard
          title="Confirmed upcoming"
          value={String(totals.confirmed)}
          hint="Visits ready on the schedule"
          icon={<CheckCircle className="size-5 text-[#1a6fd4]" />}
          tone="blue"
        />
      </div>
    </section>
  );
}
