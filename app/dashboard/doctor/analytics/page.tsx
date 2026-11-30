import { subDays } from "date-fns";
import { DoctorAnalyticsInsights } from "@/components/dashboard/DoctorAnalyticsInsights";
import { UpgradeRequired } from "@/components/dashboard/UpgradeRequired";
import { buildDailyBookingSeries } from "@/lib/analytics/daily-series";
import { getTenantScope } from "@/lib/auth/scope";
import { getScopeEntitlements } from "@/lib/billing/entitlements";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Patient } from "@/models/Patient";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function DoctorAnalyticsPage() {
  const scope = await getTenantScope();
  const entitlements = await getScopeEntitlements(scope);
  if (!entitlements.advancedAnalytics) {
    return (
      <UpgradeRequired
        feature="Advanced analytics"
        billingHref="/dashboard/doctor/billing"
        reason={entitlements.reason}
      />
    );
  }
  await connectToDatabase();

  const since = subDays(new Date(), 29);
  since.setHours(0, 0, 0, 0);

  const [appts, completed, cancelled, pending, confirmed, noShow, patientCount] = scope.doctorId
    ? await Promise.all([
        Appointment.find({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: since },
        })
          .select("appointmentDate status patientPhone patientName")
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
        Appointment.countDocuments({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: since },
          status: "pending",
        }),
        Appointment.countDocuments({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: since },
          status: "confirmed",
        }),
        Appointment.countDocuments({
          doctorId: scope.doctorId,
          appointmentDate: { $gte: since },
          status: "no_show",
        }),
        Patient.countDocuments({ doctorId: scope.doctorId }),
      ])
    : [[], 0, 0, 0, 0, 0, 0];

  const series = buildDailyBookingSeries(appts as { appointmentDate: Date }[], 30);
  const denom = completed + cancelled;
  const completionRate = denom > 0 ? Math.round((completed / denom) * 100) : 0;
  const avgPerDay = (appts.length / 30).toFixed(1);

  const weekdayCounts = Array.from({ length: 7 }, (_, i) => ({ day: WEEKDAYS[i], count: 0 }));
  for (const appt of appts as { appointmentDate: Date }[]) {
    const day = new Date(appt.appointmentDate).getDay();
    weekdayCounts[day].count += 1;
  }
  const weekdayData = [...weekdayCounts.slice(1), weekdayCounts[0]];

  const statusData = [
    { name: "Completed", value: completed, color: "#00c9a7" },
    { name: "Confirmed", value: confirmed, color: "#1a6fd4" },
    { name: "Pending", value: pending, color: "#f59e0b" },
    { name: "Cancelled", value: cancelled, color: "#ef4444" },
    { name: "No show", value: noShow, color: "#94a3b8" },
  ];

  return (
    <DoctorAnalyticsInsights
      series={series}
      totals={{
        scheduled: appts.length,
        completed,
        cancelled,
        pending,
        confirmed,
        noShow,
        uniquePatients: patientCount,
        completionRate,
        avgPerDay,
      }}
      weekdayData={weekdayData}
      statusData={statusData}
    />
  );
}
