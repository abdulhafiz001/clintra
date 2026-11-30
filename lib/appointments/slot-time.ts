/** All stored appointment dates are UTC-midnight calendar days for the practice's market. */
export const APPOINTMENT_TIMEZONE = "Africa/Lagos";

export function parseTime(value: string): { minutes: number } | null {
  if (!/^\d{2}:\d{2}$/.test(value)) return null;
  const [hours, minutes] = value.split(":").map(Number);
  if (hours > 23 || minutes > 59) return null;
  return { minutes: hours * 60 + minutes };
}

export function formatTime(minutes: number): string {
  const normalised = ((minutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalised / 60);
  const mins = normalised % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function addMinutes(time: string, minutes: number): string | null {
  const parsed = parseTime(time);
  if (!parsed || !Number.isFinite(minutes) || minutes <= 0) return null;
  return formatTime(parsed.minutes + minutes);
}

export function parseCalendarDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

export function dateKey(value: Date): string {
  return new Date(value).toISOString().slice(0, 10);
}

export function timesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  const startA = parseTime(aStart)?.minutes;
  const endA = parseTime(aEnd)?.minutes;
  const startB = parseTime(bStart)?.minutes;
  const endB = parseTime(bEnd)?.minutes;
  if (startA === undefined || endA === undefined || startB === undefined || endB === undefined) return true;
  return startA < endB && endA > startB;
}
