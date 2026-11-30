import { format, subDays } from "date-fns";
import {
  Calendar,
  CalendarDays,
  Clock,
  ExternalLink,
  Percent,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users,
} from "lucide-react";
import { AppointmentsTrendChart } from "@/components/dashboard/AppointmentsTrendChart";
import { StatsCard } from "@/components/shared/StatsCard";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDailyBookingSeries } from "@/lib/analytics/daily-series";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { Patient } from "@/models/Patient";
import { Types } from "mongoose";

export default async function ClinicDashboardPage() {
  console.log("[ClinicDashboardPage] Loading clinic overview dashboard");

  const scope = await getTenantScope();
  await connectToDatabase();

  const clinicId = scope.clinicId;
  console.log(`[ClinicDashboardPage] Resolved tenant scope — clinicId: ${clinicId ?? "none"}`);

  const clinic = clinicId
    ? await Clinic.findById(clinicId).select("name slug type").lean<{ name: string; slug: string; type?: string }>()
    : null;

  if (clinic) {
    console.log(`[ClinicDashboardPage] Loaded clinic profile: ${clinic.name} (${clinic.slug})`);
  }

  const since = subDays(new Date(), 29);
  since.setHours(0, 0, 0, 0);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const [
    doctorCount,
    patientCount,
    appointmentCount,
    completed,
    cancelled,
    todayCount,
    upcoming,
    apptsSeries,
    doctors,
    apptByDoctor,
  ] = clinicId
    ? await Promise.all([
        Doctor.countDocuments({ clinicId, isActive: { $ne: false } }),
        Patient.countDocuments({ clinicId }),
        Appointment.countDocuments({ clinicId }),
        Appointment.countDocuments({ clinicId, status: "completed" }),
        Appointment.countDocuments({ clinicId, status: "cancelled" }),
        Appointment.countDocuments({
          clinicId,
          appointmentDate: { $gte: todayStart, $lt: todayEnd },
          status: { $nin: ["cancelled", "no_show"] },
        }),
        Appointment.find({
          clinicId,
          appointmentDate: { $gte: new Date() },
          status: { $nin: ["cancelled", "no_show"] },
        })
          .sort({ appointmentDate: 1 })
          .limit(5)
          .lean(),
        Appointment.find({ clinicId, appointmentDate: { $gte: since } })
          .select("appointmentDate")
          .lean(),
        Doctor.find({ clinicId, isActive: true })
          .select("firstName lastName")
          .sort({ lastName: 1 })
          .limit(12)
          .lean(),
        Appointment.aggregate<{ _id: Types.ObjectId; n: number }>([
          { $match: { clinicId: new Types.ObjectId(clinicId) } },
          { $group: { _id: "$doctorId", n: { $sum: 1 } } },
        ]),
      ])
    : [0, 0, 0, 0, 0, 0, [], [], [], []];

  console.log(
    `[ClinicDashboardPage] Stats — doctors: ${doctorCount}, patients: ${patientCount}, appointments: ${appointmentCount}, today: ${todayCount}`,
  );

  const countMap = new Map<string, number>(
    (apptByDoctor as { _id: Types.ObjectId; n: number }[]).map((r) => [String(r._id), r.n]),
  );

  const denom = completed + cancelled;
  const completionRate = denom > 0 ? Math.round((completed / denom) * 100) : 0;

  const series = clinicId
    ? buildDailyBookingSeries(apptsSeries as { appointmentDate: Date }[], 30)
    : [];

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00c9a7]/10 px-3 py-1 text-xs font-bold text-[#00a893]">
            Clinic dashboard
          </span>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-[#0f172a]">
            {clinic?.name ?? "Your Clinic Overview"}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            {clinic?.type ? `${clinic.type.replace(/_/g, " ")} clinic` : "Healthcare facility"} · Track doctors,
            patients, and bookings from one place.
          </p>
        </div>

        {clinic?.slug ? (
          <div className="flex shrink-0 flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
            <ButtonLink
              href={`/clinic/${clinic.slug}`}
              target="_blank"
              className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1a6fd4] text-xs font-bold text-white shadow-sm transition-all hover:scale-[1.02] hover:bg-[#155bb5] active:scale-[0.98]"
            >
              <ExternalLink className="size-4" />
              Open Public Page
            </ButtonLink>
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Scheduled Today"
          value={String(todayCount)}
          icon={<Calendar className="size-5" />}
          change="Visits across all doctors"
          color="teal"
        />
        <StatsCard
          title="Active Doctors"
          value={String(doctorCount)}
          icon={<Stethoscope className="size-5" />}
          change="Practitioners on your roster"
          color="blue"
        />
        <StatsCard
          title="Total Patients"
          value={String(patientCount)}
          icon={<Users className="size-5" />}
          change="Registered patient profiles"
          color="cyan"
        />
        <StatsCard
          title="Completion Rate"
          value={`${completionRate}%`}
          icon={<Percent className="size-5" />}
          change="Completed vs cancelled"
          color="navy"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatsCard
          title="All-Time Bookings"
          value={String(appointmentCount)}
          icon={<TrendingUp className="size-5" />}
          change="Total appointments recorded"
          color="navy"
        />
        <StatsCard
          title="Upcoming Visits"
          value={String((upcoming as unknown[]).length)}
          icon={<CalendarDays className="size-5" />}
          change="Next scheduled appointments"
          color="teal"
        />
      </div>

      {clinicId ? (
        <AppointmentsTrendChart
          title="Appointment Volume Trend (Last 30 Days)"
          description="Daily bookings across all doctors at your clinic."
          data={series}
        />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden rounded-2xl border-slate-100 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <CardTitle className="font-display text-lg font-bold text-slate-800">Next Scheduled Visits</CardTitle>
              <CardDescription className="mt-1 text-xs text-slate-400">
                Upcoming appointments across all doctors
              </CardDescription>
            </div>
            <ButtonLink
              href="/dashboard/clinic/appointments"
              size="sm"
              variant="outline"
              className="h-8 rounded-lg border-slate-200 px-3 text-xs hover:bg-slate-50"
            >
              View all
            </ButtonLink>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {(upcoming as { _id: unknown; patientName?: string; appointmentDate: Date; startTime: string; status: string }[])
              .length === 0 ? (
              <div className="p-6 text-center text-slate-400">
                <Clock className="mx-auto mb-2 size-10 text-slate-300" />
                <p className="text-sm">No upcoming appointments yet.</p>
              </div>
            ) : (
              (upcoming as { _id: unknown; patientName?: string; appointmentDate: Date; startTime: string; status: string }[]).map(
                (a) => (
                  <div
                    key={String(a._id)}
                    className="flex items-center justify-between p-4 transition-colors hover:bg-slate-50/50"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
                        {a.patientName?.charAt(0) || "P"}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{a.patientName}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                          <Calendar className="size-3.5 text-[#1a6fd4]" />
                          {format(new Date(a.appointmentDate), "EEE, MMM d")}
                          <span className="text-slate-300">·</span>
                          <Clock className="size-3.5 text-[#00c9a7]" />
                          {a.startTime}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="rounded-full border border-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600"
                    >
                      {a.status}
                    </Badge>
                  </div>
                ),
              )
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-2xl border-slate-100 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <CardTitle className="font-display text-lg font-bold text-slate-800">Doctor Roster</CardTitle>
              <CardDescription className="mt-1 text-xs text-slate-400">
                Appointment volume by practitioner
              </CardDescription>
            </div>
            <ButtonLink
              href="/dashboard/clinic/doctors"
              size="sm"
              variant="outline"
              className="h-8 rounded-lg border-slate-200 px-3 text-xs hover:bg-slate-50"
            >
              Manage
            </ButtonLink>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {(doctors as { _id: unknown; firstName: string; lastName: string }[]).length === 0 ? (
              <div className="p-6 text-center text-slate-400">
                <Stethoscope className="mx-auto mb-2 size-10 text-slate-300" />
                <p className="text-sm">No active doctors yet.</p>
              </div>
            ) : (
              (doctors as { _id: unknown; firstName: string; lastName: string }[]).map((d) => (
                <div
                  key={String(d._id)}
                  className="flex items-center justify-between px-4 py-3.5 text-sm transition-colors hover:bg-slate-50/50"
                >
                  <span className="font-semibold text-slate-800">
                    Dr. {d.firstName} {d.lastName}
                  </span>
                  <span className="rounded-full bg-[#00c9a7]/10 px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#00a893]">
                    {countMap.get(String(d._id)) ?? 0} appts
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden rounded-2xl border-slate-100 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 pb-4">
          <CardTitle className="font-display text-lg font-bold text-slate-800">Quick Actions</CardTitle>
          <CardDescription className="mt-1 text-xs text-slate-400">
            Shortcuts to common clinic management tasks
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3.5 p-6 sm:grid-cols-4">
          <ButtonLink
            href="/dashboard/clinic/appointments"
            className="flex h-14 flex-col items-center justify-center gap-1 rounded-2xl border border-slate-100 bg-white text-xs font-bold text-slate-700 shadow-none transition-all hover:-translate-y-0.5 hover:border-[#00c9a7]/30 hover:bg-slate-50/50"
          >
            <Calendar className="size-5 text-[#00c9a7]" />
            Appointments
          </ButtonLink>
          <ButtonLink
            href="/dashboard/clinic/patients"
            className="flex h-14 flex-col items-center justify-center gap-1 rounded-2xl border border-slate-100 bg-white text-xs font-bold text-slate-700 shadow-none transition-all hover:-translate-y-0.5 hover:border-[#1a6fd4]/30 hover:bg-slate-50/50"
          >
            <Users className="size-5 text-[#1a6fd4]" />
            Patients
          </ButtonLink>
          <ButtonLink
            href="/dashboard/clinic/doctors"
            className="flex h-14 flex-col items-center justify-center gap-1 rounded-2xl border border-slate-100 bg-white text-xs font-bold text-slate-700 shadow-none transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-slate-50/50"
          >
            <Stethoscope className="size-5 text-cyan-600" />
            Doctors
          </ButtonLink>
          <ButtonLink
            href="/dashboard/clinic/landing-page"
            className="flex h-14 flex-col items-center justify-center gap-1 rounded-2xl border border-slate-100 bg-white text-xs font-bold text-slate-700 shadow-none transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50/50"
          >
            <Sparkles className="size-5 text-amber-500" />
            Public Page
          </ButtonLink>
        </CardContent>
      </Card>
    </section>
  );
}
