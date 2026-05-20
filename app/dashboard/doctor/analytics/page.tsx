import { CalendarDays, CheckCircle, XCircle } from "lucide-react";
import { AppointmentsTrendChart } from "@/components/dashboard/AppointmentsTrendChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDailyBookingSeries } from "@/lib/analytics/daily-series";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { subDays } from "date-fns";

export default async function DoctorAnalyticsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const since = subDays(new Date(), 29);
  since.setHours(0, 0, 0, 0);

  const [appts, completed, cancelled] = scope.doctorId
    ? await Promise.all([
        Appointment.find({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: since },
        })
          .select("appointmentDate")
          .lean(),
        Appointment.countDocuments({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: since },
          status: "completed",
        }),
        Appointment.countDocuments({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: since },
          status: "cancelled",
        }),
      ])
    : [[], 0, 0];

  const series = buildDailyBookingSeries(appts as { appointmentDate: Date }[], 30);

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Analytics</p>
        <h1 className="font-display text-3xl font-bold">Your practice</h1>
        <p className="text-muted-foreground mt-1 text-sm">Last 30 days of appointment activity.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Scheduled volume</CardTitle>
            <CalendarDays className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{appts.length}</p>
            <p className="text-muted-foreground text-xs">Appointments in range</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{completed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
            <XCircle className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{cancelled}</p>
          </CardContent>
        </Card>
      </div>
      <AppointmentsTrendChart title="Bookings per day" description="Total appointments logged each day." data={series} />
    </section>
  );
}
