import { CalendarDays } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";

export default function ClinicCalendarPage() {
  return (
    <section className="grid gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-teal">Calendar</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy">Clinic calendar</h1>
      </div>
      <EmptyState
        icon={<CalendarDays className="size-8" />}
        title="Calendar shell ready"
        description="Appointments are being stored through the API. Full drag-and-drop calendar view can be layered on this page."
      />
    </section>
  );
}
