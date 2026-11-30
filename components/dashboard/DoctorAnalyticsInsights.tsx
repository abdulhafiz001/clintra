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
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";

type Point = { date: string; count: number };

type DoctorAnalyticsInsightsProps = {
  series: Point[];
  totals: {
    scheduled: number;
    completed: number;
    cancelled: number;
    pending: number;
    confirmed: number;
    noShow: number;
    uniquePatients: number;
    completionRate: number;
    avgPerDay: string;
  };
  weekdayData: { day: string; count: number }[];
  statusData: { name: string; value: number; color: string }[];
};

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e2e8f0",
  background: "#ffffff",
  fontSize: 12,
};

export function DoctorAnalyticsInsights({
  series,
  totals,
  weekdayData,
  statusData,
}: DoctorAnalyticsInsightsProps) {
  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div>
        <span className="inline-flex rounded-full bg-[#1a6fd4]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1a6fd4]">
          Analytics
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900">
          Practice insights
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          A clear picture of how patients are booking and showing up over the last 30 days.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Bookings"
          value={String(totals.scheduled)}
          change="Appointments in the last 30 days"
          icon={<CalendarDays className="size-5" />}
          color="teal"
        />
        <StatsCard
          title="Completed"
          value={String(totals.completed)}
          change={`${totals.completionRate}% completion rate`}
          icon={<CheckCircle className="size-5" />}
          color="blue"
        />
        <StatsCard
          title="Unique patients"
          value={String(totals.uniquePatients)}
          change="People who booked with you"
          icon={<Users className="size-5" />}
          color="cyan"
        />
        <StatsCard
          title="Daily average"
          value={totals.avgPerDay}
          change="Visits per day on average"
          icon={<TrendingUp className="size-5" />}
          color="navy"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="rounded-2xl border-slate-100 shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display text-lg font-bold text-slate-900">Booking trend</CardTitle>
            <CardDescription>Daily appointment volume over the last 30 days</CardDescription>
          </CardHeader>
          <CardContent className="h-72 pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="count" stroke="#00c9a7" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-lg font-bold text-slate-900">Visit outcomes</CardTitle>
            <CardDescription>How appointments ended this month</CardDescription>
          </CardHeader>
          <CardContent className="h-72 pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 grid gap-2">
              {statusData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-600">
                    <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-bold tabular-nums text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-lg font-bold text-slate-900">Busiest days</CardTitle>
            <CardDescription>Which days patients book with you most</CardDescription>
          </CardHeader>
          <CardContent className="h-64 pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekdayData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} width={28} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#1a6fd4" radius={[8, 8, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader>
            <CardTitle className="font-display text-lg font-bold text-slate-900">Quick health check</CardTitle>
            <CardDescription>Signals worth keeping an eye on</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <InsightRow
              icon={<Clock className="size-4 text-[#c2410c]" />}
              label="Waiting to confirm"
              value={String(totals.pending)}
              hint="Visits still pending confirmation"
              tone="amber"
            />
            <InsightRow
              icon={<CheckCircle className="size-4 text-[#00c9a7]" />}
              label="Confirmed upcoming"
              value={String(totals.confirmed)}
              hint="Visits already confirmed"
              tone="teal"
            />
            <InsightRow
              icon={<XCircle className="size-4 text-[#dc2626]" />}
              label="Cancelled"
              value={String(totals.cancelled)}
              hint="Visits cancelled this month"
              tone="red"
            />
            <InsightRow
              icon={<Percent className="size-4 text-[#1a6fd4]" />}
              label="Completion rate"
              value={`${totals.completionRate}%`}
              hint="Completed vs cancelled visits"
              tone="blue"
            />
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function InsightRow({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
  tone: "teal" | "blue" | "amber" | "red";
}) {
  const toneMap = {
    teal: "border-[#00c9a7]/20 bg-[#00c9a7]/5",
    blue: "border-[#1a6fd4]/20 bg-[#1a6fd4]/5",
    amber: "border-[#fdba74]/30 bg-[#fff7ed]",
    red: "border-[#fecaca]/50 bg-[#fef2f2]",
  };

  return (
    <div className={cn("flex items-center justify-between rounded-2xl border p-4", toneMap[tone])}>
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-white p-2 shadow-sm">{icon}</div>
        <div>
          <p className="text-sm font-bold text-slate-800">{label}</p>
          <p className="text-xs text-slate-500">{hint}</p>
        </div>
      </div>
      <p className="font-display text-2xl font-extrabold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}
