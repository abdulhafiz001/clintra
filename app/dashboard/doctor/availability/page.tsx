import { DoctorAvailabilityEditor } from "@/components/dashboard/DoctorAvailabilityEditor";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";

export default async function DoctorAvailabilityPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const doctor = scope.doctorId
    ? await Doctor.findById(scope.doctorId).select("availability blockedDates").lean()
    : null;

  const availability = doctor?.availability
    ? JSON.parse(JSON.stringify(doctor.availability))
    : [];

  const blockedDates = (doctor?.blockedDates ?? []).map((b: { date?: Date | string; reason?: string }) => {
    const raw = b.date;
    const d = raw instanceof Date ? raw : typeof raw === "string" ? new Date(raw) : new Date();
    return { date: d.toISOString().slice(0, 10), reason: b.reason ?? "" };
  });

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Availability</p>
        <h1 className="font-display text-3xl font-bold">Weekly schedule</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Control when new bookings are allowed and block specific dates off.
        </p>
      </div>
      <DoctorAvailabilityEditor initialAvailability={availability} initialBlockedDates={blockedDates} />
    </section>
  );
}
