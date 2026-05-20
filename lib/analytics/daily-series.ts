import { addDays, format, startOfDay, subDays } from "date-fns";

type Appt = { appointmentDate: Date | string };

/** Fills the last `dayCount` calendar days with booking counts (for charts). */
export function buildDailyBookingSeries(appts: Appt[], dayCount: number) {
  const today = startOfDay(new Date());
  const start = subDays(today, dayCount - 1);
  const keyOrder: string[] = [];
  for (let i = 0; i < dayCount; i++) {
    keyOrder.push(format(addDays(start, i), "yyyy-MM-dd"));
  }
  const counts = new Map<string, number>(keyOrder.map((k) => [k, 0]));
  for (const a of appts) {
    const key = format(startOfDay(new Date(a.appointmentDate)), "yyyy-MM-dd");
    if (counts.has(key)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return keyOrder.map((iso) => ({
    date: format(new Date(`${iso}T12:00:00`), "MMM d"),
    count: counts.get(iso) ?? 0,
  }));
}
