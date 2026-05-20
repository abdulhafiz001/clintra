import { addDays, format, startOfWeek } from "date-fns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";

const statusVariant: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  pending: "secondary",
  confirmed: "default",
  completed: "outline",
  cancelled: "destructive",
  no_show: "destructive",
};

export default async function DoctorCalendarPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = addDays(start, 7);

  const list = scope.doctorId
    ? await Appointment.find({
        doctorId: scope.doctorId,
        appointmentDate: { $gte: start, $lt: end },
      })
        .sort({ appointmentDate: 1, startTime: 1 })
        .lean()
    : [];

  const byDay = new Map<string, typeof list>();
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i);
    byDay.set(format(d, "yyyy-MM-dd"), []);
  }
  for (const a of list) {
    const key = format(new Date(a.appointmentDate), "yyyy-MM-dd");
    const arr = byDay.get(key);
    if (arr) arr.push(a);
  }

  return (
    <section className="grid gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-primary text-sm font-semibold tracking-wide uppercase">Calendar</p>
          <h1 className="font-display text-3xl font-bold">This week</h1>
          <p className="text-muted-foreground text-sm">
            {format(start, "MMM d")} – {format(addDays(start, 6), "MMM d, yyyy")}
          </p>
        </div>
        <Button render={<Link href="/dashboard/doctor/appointments" />}>List view</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from(byDay.entries()).map(([dayKey, appts]) => {
          const dayDate = new Date(dayKey + "T12:00:00");
          return (
            <Card key={dayKey}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{format(dayDate, "EEEE, MMM d")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {appts.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No appointments</p>
                ) : (
                  appts.map((a) => (
                    <div
                      key={String(a._id)}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{a.patientName}</p>
                        <p className="text-muted-foreground">
                          {a.startTime} – {a.endTime}
                        </p>
                      </div>
                      <Badge variant={statusVariant[a.status] ?? "secondary"} className="capitalize">
                        {a.status.replace("_", " ")}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
      <p className="text-muted-foreground text-sm">
        Need to block days or edit hours? Use <Link className="text-primary font-semibold underline" href="/dashboard/doctor/availability">Availability</Link>.
      </p>
    </section>
  );
}
