import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Download, FileText, Stethoscope, Users } from "lucide-react";
import { StatsCard } from "@/components/shared/StatsCard";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { ActivityLog } from "@/models/ActivityLog";
import { Appointment } from "@/models/Appointment";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { Patient } from "@/models/Patient";
import { User } from "@/models/User";

export default async function AdminConsolePage() {
  const scope = await getTenantScope();
  if (scope.role !== "super_admin") redirect("/dashboard");

  await connectToDatabase();
  const [users, clinics, doctors, patients, appointments, recentActivity] = await Promise.all([
    User.countDocuments({}),
    Clinic.countDocuments({}),
    Doctor.countDocuments({}),
    Patient.countDocuments({}),
    Appointment.countDocuments({}),
    ActivityLog.find({})
      .sort({ createdAt: -1 })
      .limit(20)
      .select("action entityType summary createdAt")
      .lean(),
  ]);

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal">Platform</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy">Admin console</h1>
          <p className="mt-2 text-muted">A read-only view of platform usage and recent activity.</p>
        </div>
        <Link
          href="/api/admin/audit/export"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition hover:border-[#1a6fd4]/30 hover:text-[#1a6fd4]"
        >
          <Download className="size-4" /> Export audit CSV
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatsCard title="Users" value={String(users)} icon={<Users className="size-5" />} />
        <StatsCard title="Clinics" value={String(clinics)} icon={<FileText className="size-5" />} color="blue" />
        <StatsCard title="Doctors" value={String(doctors)} icon={<Stethoscope className="size-5" />} color="cyan" />
        <StatsCard title="Patients" value={String(patients)} icon={<Users className="size-5" />} />
        <StatsCard title="Appointments" value={String(appointments)} icon={<CalendarDays className="size-5" />} color="blue" />
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold text-slate-900">Recent activity</h2>
        {recentActivity.length ? (
          <ul className="mt-4 grid gap-3">
            {recentActivity.map((item, index) => (
              <li
                key={`${String(item.action)}-${String(item.createdAt)}-${index}`}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 py-2 text-sm last:border-0"
              >
                <span className="font-semibold text-slate-700">{String(item.action)}</span>
                <span className="text-xs text-slate-400">{String(item.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-400">No activity recorded yet.</p>
        )}
      </div>
    </section>
  );
}
