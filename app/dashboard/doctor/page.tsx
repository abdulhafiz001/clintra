import { format } from "date-fns";
import { CalendarDays, Percent, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";

export default async function DoctorDashboardPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const filter = scope.doctorId ? { doctorId: scope.doctorId } : null;
  const [totalAppts, patientCount, completed, cancelled] = filter
    ? await Promise.all([
        Appointment.countDocuments(filter),
        Patient.countDocuments({ doctorId: scope.doctorId }),
        Appointment.countDocuments({ ...filter, status: "completed" }),
        Appointment.countDocuments({ ...filter, status: "cancelled" }),
      ])
    : [0, 0, 0, 0];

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

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Doctor dashboard</p>
        <h1 className="font-display text-3xl font-bold">Your practice overview</h1>
        <p className="text-muted-foreground mt-1 text-sm">Manage appointments, patients, and public booking.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <CalendarDays className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{todayCount}</p>
            <p className="text-muted-foreground text-xs">Appointments scheduled today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Patients</CardTitle>
            <Users className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{patientCount}</p>
            <p className="text-muted-foreground text-xs">Total in your directory</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completion rate</CardTitle>
            <Percent className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{completionRate}%</p>
            <p className="text-muted-foreground text-xs">Completed vs cancelled (all time)</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">All appointments</CardTitle>
            <TrendingUp className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalAppts}</p>
            <p className="text-muted-foreground text-xs">Recorded in Clintra</p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Up next</CardTitle>
              <CardDescription>Next five scheduled visits</CardDescription>
            </div>

            <ButtonLink href="/dashboard/doctor/appointments" size="sm" variant="outline">
              View all
            </ButtonLink>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.length === 0 ? (
              <p className="text-muted-foreground text-sm">No upcoming appointments.</p>
            ) : (
              upcoming.map((a) => (
                <div key={String(a._id)} className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium">{a.patientName}</p>
                    <p className="text-muted-foreground text-xs">
                      {format(new Date(a.appointmentDate), "EEE, MMM d")} · {a.startTime}
                    </p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {a.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Shortcuts to common tasks</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <ButtonLink href="/dashboard/doctor/appointments">Appointments</ButtonLink>
            <ButtonLink href="/dashboard/doctor/patients" variant="outline">
              Patients
            </ButtonLink>
            <ButtonLink href="/dashboard/doctor/calendar" variant="outline">
              Calendar
            </ButtonLink>
            <ButtonLink href="/dashboard/doctor/services" variant="outline">
              Services
            </ButtonLink>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
