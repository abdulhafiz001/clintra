import { CalendarDays, CheckCircle, Stethoscope, Users, XCircle } from "lucide-react";
import { AppointmentsTrendChart } from "@/components/dashboard/AppointmentsTrendChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDailyBookingSeries } from "@/lib/analytics/daily-series";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";
import { Patient } from "@/models/Patient";
import { subDays } from "date-fns";

export default async function ClinicAnalyticsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const clinicId = scope.clinicId;
  const since = subDays(new Date(), 29);
  since.setHours(0, 0, 0, 0);

  const [appts, completed, cancelled, doctorCount, patientCount] = clinicId
    ? await Promise.all([
        Appointment.find({
          clinicId,
          appointmentDate: { $gte: since },
        })
          .select("appointmentDate")
          .lean(),
        Appointment.countDocuments({
          clinicId,
          appointmentDate: { $gte: since },
          status: "completed",
        }),
        Appointment.countDocuments({
          clinicId,
          appointmentDate: { $gte: since },
          status: "cancelled",
        }),
        Doctor.countDocuments({ clinicId }),
        Patient.countDocuments({ clinicId }),
      ])
    : [[], 0, 0, 0, 0];

  const series = buildDailyBookingSeries(appts as { appointmentDate: Date }[], 30);

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Analytics</p>
        <h1 className="font-display text-3xl font-bold">Clinic operations</h1>
        <p className="text-muted-foreground mt-1 text-sm">Multi-doctor booking trends for the last 30 days.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Doctors</CardTitle>
            <Stethoscope className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{doctorCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Patients</CardTitle>
            <Users className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{patientCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Appointments</CardTitle>
            <CalendarDays className="text-muted-foreground size-4" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{appts.length}</p>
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
      <AppointmentsTrendChart title="Clinic bookings per day" description="All doctors combined." data={series} />
    </section>
  );
}
