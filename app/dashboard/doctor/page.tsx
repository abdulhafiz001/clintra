import { format, subDays } from "date-fns";
import { CalendarDays, Percent, TrendingUp, Users, ExternalLink, Calendar, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/shared/StatsCard";
import { AppointmentsTrendChart } from "@/components/dashboard/AppointmentsTrendChart";
import { buildDailyBookingSeries } from "@/lib/analytics/daily-series";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";
import { Doctor } from "@/models/Doctor";

export default async function DoctorDashboardPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const filter = scope.doctorId ? { doctorId: scope.doctorId } : null;

  // Fetch Doctor info for slug
  const doctor = scope.doctorId ? await Doctor.findById(scope.doctorId).select("slug firstName lastName specialty").lean() : null;

  const since = subDays(new Date(), 29);
  since.setHours(0, 0, 0, 0);

  const [totalAppts, patientCount, completed, cancelled, apptsSeries] = filter
    ? await Promise.all([
        Appointment.countDocuments(filter),
        Patient.countDocuments({ doctorId: scope.doctorId }),
        Appointment.countDocuments({ ...filter, status: "completed" }),
        Appointment.countDocuments({ ...filter, status: "cancelled" }),
        Appointment.find({ doctorId: scope.doctorId, appointmentDate: { $gte: since } })
          .select("appointmentDate")
          .lean(),
      ])
    : [0, 0, 0, 0, []];

  const denom = completed + cancelled;
  const completionRate = denom > 0 ? Math.round((completed / denom) * 100) : 0;

  const upcoming =
    filter && scope.doctorId
      ? await Appointment.find({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: new Date() },
          status: { $nin: ["cancelled"] },
        })
          .sort({ appointmentDate: 1 })
          .limit(5)
          .lean()
      : [];

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const todayCount =
    filter && scope.doctorId
      ? await Appointment.countDocuments({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: todayStart, $lt: todayEnd },
          status: { $nin: ["cancelled"] },
        })
      : 0;

  const series = scope.doctorId
    ? buildDailyBookingSeries(apptsSeries as { appointmentDate: Date }[], 30)
    : [];

  return (
    <section className="grid gap-6 animate-[slideIn_0.3s_ease-out]">
      
      {/* Top Welcome Panel with Doctor Public Profile Link */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00c9a7]/10 px-3 py-1 text-xs font-bold text-[#00a893]">
            Doctor dashboard
          </span>
          <h1 className="mt-2.5 font-display text-3xl font-extrabold text-[#0f172a] tracking-tight">
            {doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Your Practice Overview"}
          </h1>
          <p className="text-slate-500 mt-1 text-sm leading-relaxed">
            {doctor?.specialty ? `${doctor.specialty} Specialist` : "Medical Practitioner"} · Manage bookings, configure public availability, and track patient consults.
          </p>
        </div>

        {doctor?.slug && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <ButtonLink 
              href={`/doctor/${doctor.slug}`} 
              target="_blank"
              className="h-11 rounded-xl text-xs font-bold bg-[#1a6fd4] hover:bg-[#155bb5] text-white flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <ExternalLink className="size-4" />
              Open Booking Profile
            </ButtonLink>
          </div>
        )}
      </div>

      {/* Grid Stats cards using updated StatsCard design */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Scheduled Today" 
          value={String(todayCount)} 
          icon={<Calendar className="size-5" />} 
          change="Consultations scheduled today"
          color="teal"
        />
        <StatsCard 
          title="Directory Patients" 
          value={String(patientCount)} 
          icon={<Users className="size-5" />} 
          change="Total patient profiles"
          color="blue"
        />
        <StatsCard 
          title="Completion Rate" 
          value={`${completionRate}%`} 
          icon={<Percent className="size-5" />} 
          change="Completed vs cancelled"
          color="cyan"
        />
        <StatsCard 
          title="Total Consults" 
          value={String(totalAppts)} 
          icon={<TrendingUp className="size-5" />} 
          change="All-time booked visits"
          color="navy"
        />
      </div>

      {/* Recharts Booking Chart for Doctor */}
      {scope.doctorId ? (
        <AppointmentsTrendChart
          title="Appointment Volume Trend (Last 30 Days)"
          description="A daily chronological view of patient bookings scheduled to your workspace."
          data={series}
        />
      ) : null}

      {/* Roster split screen */}
      <div className="grid gap-6 lg:grid-cols-2">
        
        {/* Next Scheduled Visists Card */}
        <Card className="border-slate-100 shadow-sm rounded-2xl overflow-hidden bg-white">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <CardTitle className="font-display text-lg font-bold text-slate-800">Next Scheduled Visits</CardTitle>
              <CardDescription className="text-xs text-slate-400 mt-1">Chronological view of your next 5 patient consultations</CardDescription>
            </div>
            <ButtonLink href="/dashboard/doctor/appointments" size="sm" variant="outline" className="rounded-lg h-8 px-3 text-xs border-slate-200 hover:bg-slate-50">
              View all
            </ButtonLink>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-slate-100">
            {upcoming.length === 0 ? (
              <div className="p-6 text-center text-slate-400">
                <Clock className="size-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm">No scheduled consultations found.</p>
              </div>
            ) : (
              upcoming.map((a) => (
                <div key={String(a._id)} className="flex items-center justify-between p-4 transition-colors hover:bg-slate-50/50">
                  <div className="flex items-center gap-3.5">
                    <div className="size-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-sm">
                      {a.patientName?.charAt(0) || "P"}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{a.patientName}</p>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <Calendar className="size-3.5 text-[#1a6fd4]" />
                        {format(new Date(a.appointmentDate), "EEE, MMM d")}
                        <span className="text-slate-300">·</span>
                        <Clock className="size-3.5 text-[#00c9a7]" />
                        {a.startTime}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="capitalize text-slate-600 border border-slate-100 px-2.5 py-0.5 text-xs rounded-full font-semibold">
                    {a.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Quick Shortcuts Widget */}
        <Card className="border-slate-100 shadow-sm rounded-2xl overflow-hidden bg-white">
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="font-display text-lg font-bold text-slate-800">Quick Actions</CardTitle>
            <CardDescription className="text-xs text-slate-400 mt-1">Instant shortcuts to workspace controls and tools</CardDescription>
          </CardHeader>
          <CardContent className="p-6 grid grid-cols-2 gap-3.5">
            
            <ButtonLink 
              href="/dashboard/doctor/appointments" 
              className="h-14 rounded-2xl border border-slate-100 hover:border-[#00c9a7]/30 hover:bg-slate-50/50 flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-700 bg-white shadow-none transition-all hover:translate-y-[-1px]"
            >
              <Calendar className="size-5 text-[#00c9a7]" />
              Manage Bookings
            </ButtonLink>
            
            <ButtonLink 
              href="/dashboard/doctor/patients" 
              className="h-14 rounded-2xl border border-slate-100 hover:border-[#1a6fd4]/30 hover:bg-slate-50/50 flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-700 bg-white shadow-none transition-all hover:translate-y-[-1px]"
            >
              <Users className="size-5 text-[#1a6fd4]" />
              Patient Database
            </ButtonLink>

            <ButtonLink 
              href="/dashboard/doctor/calendar" 
              className="h-14 rounded-2xl border border-slate-100 hover:border-cyan-300 hover:bg-slate-50/50 flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-700 bg-white shadow-none transition-all hover:translate-y-[-1px]"
            >
              <Clock className="size-5 text-cyan" />
              Roster Calendar
            </ButtonLink>

            <ButtonLink 
              href="/dashboard/doctor/services" 
              className="h-14 rounded-2xl border border-slate-100 hover:border-slate-300 hover:bg-slate-50/50 flex flex-col items-center justify-center gap-1 text-xs font-bold text-slate-700 bg-white shadow-none transition-all hover:translate-y-[-1px]"
            >
              <Sparkles className="size-5 text-amber-500" />
              Service Catalog
            </ButtonLink>

          </CardContent>
        </Card>

      </div>
    </section>
  );
}
