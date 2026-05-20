import { format, subDays } from "date-fns";
import { CalendarDays, Stethoscope, Users } from "lucide-react";
import { StatsCard } from "@/components/shared/StatsCard";
import { AppointmentsTrendChart } from "@/components/dashboard/AppointmentsTrendChart";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildDailyBookingSeries } from "@/lib/analytics/daily-series";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";
import { Patient } from "@/models/Patient";
import { Types } from "mongoose";

export default async function ClinicDashboardPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const clinicId = scope.clinicId;

  const since = subDays(new Date(), 29);
  since.setHours(0, 0, 0, 0);

  const [doctorCount, patientCount, appointmentCount, upcoming, apptsSeries, doctors, apptByDoctor] = clinicId
    ? await Promise.all([
        Doctor.countDocuments({ clinicId }),
        Patient.countDocuments({ clinicId }),
        Appointment.countDocuments({ clinicId }),
        Appointment.find({
          clinicId,
          appointmentDate: { $gte: new Date() },
          status: { $nin: ["cancelled", "no_show"] },
        })
          .sort({ appointmentDate: 1 })
          .limit(6)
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
    : [0, 0, 0, [], [], [], []];

  const countMap = new Map<string, number>(
    (apptByDoctor as { _id: Types.ObjectId; n: number }[]).map((r) => [String(r._id), r.n]),
  );

  const series = clinicId
    ? buildDailyBookingSeries(apptsSeries as { appointmentDate: Date }[], 30)
    : [];

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Clinic dashboard</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Welcome back</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Track doctors, patients, and bookings from one place.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard title="Doctors" value={String(doctorCount)} icon={<Stethoscope className="size-5" />} />
        <StatsCard title="Patients" value={String(patientCount)} icon={<Users className="size-5" />} color="blue" />
        <StatsCard
          title="Appointments"
          value={String(appointmentCount)}
          icon={<CalendarDays className="size-5" />}
          color="cyan"
        />
      </div>

      {clinicId ? (
        <AppointmentsTrendChart
          title="Bookings per day (30 days)"
          description="All doctors at this clinic."
          data={series}
        />
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="font-display text-lg">Up next</CardTitle>
              <CardDescription>Across all doctors</CardDescription>
            </div>
            <ButtonLink href="/dashboard/clinic/appointments" size="sm" variant="outline">
              View all
            </ButtonLink>
          </CardHeader>
          <CardContent className="space-y-3">
            {(upcoming as { _id: unknown; patientName?: string; appointmentDate: Date; startTime: string; status: string }[])
              .length === 0 ? (
              <p className="text-muted-foreground text-sm">No upcoming appointments.</p>
            ) : (
              (upcoming as { _id: unknown; patientName?: string; appointmentDate: Date; startTime: string; status: string }[]).map(
                (a) => (
                  <div
                    key={String(a._id)}
                    className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 last:border-0"
                  >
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
                ),
              )
            )}
          </CardContent>
        </Card>

        <Card className="border-border shadow-card">
          <CardHeader>
            <CardTitle className="font-display text-lg">Doctors</CardTitle>
            <CardDescription>Appointment volume (all time)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {(doctors as { _id: unknown; firstName: string; lastName: string }[]).length === 0 ? (
              <p className="text-muted-foreground text-sm">No active doctors yet.</p>
            ) : (
              (doctors as { _id: unknown; firstName: string; lastName: string }[]).map((d) => (
                <div key={String(d._id)} className="flex items-center justify-between border-b pb-2 text-sm last:border-0">
                  <span className="font-medium">
                    Dr. {d.firstName} {d.lastName}
                  </span>
                  <span className="text-muted-foreground tabular-nums">{countMap.get(String(d._id)) ?? 0} appts</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
