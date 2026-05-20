import { Settings } from "lucide-react";
import { getTenantScope } from "@/lib/auth/scope";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

type ServiceProfile = {
  services?: string[];
  workingHours?: { day: string; openTime: string; closeTime: string; isClosed?: boolean }[];
  availability?: { dayOfWeek: number; isAvailable?: boolean; slots?: { startTime?: string; endTime?: string }[] }[];
};

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function ServicesPage() {
  const scope = await getTenantScope();
  const profile = scope.clinicId
    ? await Clinic.findById(scope.clinicId).select("services workingHours").lean<ServiceProfile>()
    : scope.doctorId
      ? await Doctor.findById(scope.doctorId).select("services availability").lean<ServiceProfile>()
      : null;

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-teal">Services</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy">Services and Availability</h1>
        <p className="mt-2 text-muted">These services feed the public booking pages.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-border bg-white p-6 shadow-card">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#e7fbf7] p-3 text-teal">
              <Settings className="size-5" />
            </div>
            <h2 className="font-display text-xl font-bold text-navy">Published Services</h2>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {(profile?.services ?? []).map((service) => (
              <span key={service} className="rounded-full border border-border bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-navy">
                {service}
              </span>
            ))}
            {profile?.services?.length ? null : <p className="text-sm text-muted">No services added yet.</p>}
          </div>
        </article>
        <article className="rounded-xl border border-border bg-white p-6 shadow-card">
          <h2 className="font-display text-xl font-bold text-navy">Working Pattern</h2>
          <div className="mt-5 grid gap-3">
            {profile?.workingHours?.map((hour) => (
              <p key={hour.day} className="flex justify-between rounded-lg bg-[#f8fafc] px-4 py-3 text-sm text-navy">
                <span>{hour.day}</span>
                <span>{hour.isClosed ? "Closed" : `${hour.openTime} - ${hour.closeTime}`}</span>
              </p>
            ))}
            {profile?.availability?.map((item) => (
              <p key={item.dayOfWeek} className="flex justify-between rounded-lg bg-[#f8fafc] px-4 py-3 text-sm text-navy">
                <span>{days[item.dayOfWeek]}</span>
                <span>{item.slots?.map((slot) => `${slot.startTime} - ${slot.endTime}`).join(", ") || "Unavailable"}</span>
              </p>
            ))}
            {!profile?.workingHours?.length && !profile?.availability?.length ? (
              <p className="text-sm text-muted">No availability configured yet.</p>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  );
}
