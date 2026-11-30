import { subDays } from "date-fns";
import { ClinicAnalyticsInsights } from "@/components/dashboard/ClinicAnalyticsInsights";
import { UpgradeRequired } from "@/components/dashboard/UpgradeRequired";
import { buildDailyBookingSeries } from "@/lib/analytics/daily-series";
import { getTenantScope } from "@/lib/auth/scope";
import { getScopeEntitlements } from "@/lib/billing/entitlements";
import { connectToDatabase } from "@/lib/db/connect";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";
import { Patient } from "@/models/Patient";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default async function ClinicAnalyticsPage() {
  const scope = await getTenantScope();
  const entitlements = await getScopeEntitlements(scope);
  if (!entitlements.advancedAnalytics) {
    return (
      <UpgradeRequired
        feature="Advanced analytics"
        billingHref="/dashboard/clinic/billing"
        reason={entitlements.reason}
      />
    );
  }
  await connectToDatabase();

  const clinicId = scope.clinicId;
  const since = subDays(new Date(), 29);
  since.setHours(0, 0, 0, 0);

  const [appts, completed, cancelled, pending, confirmed, noShow, doctorCount, patientCount, doctors] = clinicId
    ? await Promise.all([
        Appointment.find({ clinicId, appointmentDate: { $gte: since } })
          .select("appointmentDate status doctorId")
          .lean(),
        Appointment.countDocuments({ clinicId, appointmentDate: { $gte: since }, status: "completed" }),
        Appointment.countDocuments({ clinicId, appointmentDate: { $gte: since }, status: "cancelled" }),
        Appointment.countDocuments({ clinicId, appointmentDate: { $gte: since }, status: "pending" }),
        Appointment.countDocuments({ clinicId, appointmentDate: { $gte: since }, status: "confirmed" }),
        Appointment.countDocuments({ clinicId, appointmentDate: { $gte: since }, status: "no_show" }),
        Doctor.countDocuments({ clinicId, isActive: { $ne: false } }),
        Patient.countDocuments({ clinicId }),
        Doctor.find({ clinicId }).select("firstName lastName").lean(),
      ])
    : [[], 0, 0, 0, 0, 0, 0, 0, []];

  const series = buildDailyBookingSeries(appts as { appointmentDate: Date }[], 30);
  const denom = completed + cancelled;
  const completionRate = denom > 0 ? Math.round((completed / denom) * 100) : 0;
  const pendingRate = appts.length > 0 ? Math.round((pending / appts.length) * 100) : 0;
  const avgPerDay = (appts.length / 30).toFixed(1);

  const weekdayCounts = Array.from({ length: 7 }, (_, i) => ({ day: WEEKDAYS[i], count: 0 }));
  for (const appt of appts as { appointmentDate: Date }[]) {
    weekdayCounts[new Date(appt.appointmentDate).getDay()].count += 1;
  }
  const weekdayData = [...weekdayCounts.slice(1), weekdayCounts[0]];

  const statusData = [
    { name: "Completed", value: completed, color: "#00c9a7" },
    { name: "Confirmed", value: confirmed, color: "#1a6fd4" },
    { name: "Pending", value: pending, color: "#f59e0b" },
    { name: "Cancelled", value: cancelled, color: "#ef4444" },
    { name: "No show", value: noShow, color: "#94a3b8" },
  ];

  const doctorNameById = new Map(
    (doctors as { _id: object; firstName: string; lastName: string }[]).map((d) => [
      String(d._id),
      `Dr. ${d.firstName} ${d.lastName}`,
    ]),
  );
  const doctorCounts = new Map<string, number>();
  for (const appt of appts as { doctorId?: object }[]) {
    const id = appt.doctorId ? String(appt.doctorId) : "unknown";
    doctorCounts.set(id, (doctorCounts.get(id) ?? 0) + 1);
  }
  const doctorBreakdown = [...doctorCounts.entries()]
    .map(([id, count]) => ({ name: doctorNameById.get(id) ?? "Unknown doctor", count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <ClinicAnalyticsInsights
      series={series}
      totals={{
        scheduled: appts.length,
        completed,
        cancelled,
        pending,
        confirmed,
        noShow,
        doctorCount,
        patientCount,
        completionRate,
        avgPerDay,
        pendingRate,
      }}
      weekdayData={weekdayData}
      statusData={statusData}
      doctorBreakdown={doctorBreakdown}
    />
  );
}
