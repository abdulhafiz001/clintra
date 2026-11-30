import { NextResponse } from "next/server";
import { parseObjectId } from "@/lib/api/object-id";
import { forbidden, unauthorized } from "@/lib/api/responses";
import { rateLimit } from "@/lib/api/rate-limit";
import { validateAppointmentSlot } from "@/lib/appointments/slot-service";
import { addMinutes, parseCalendarDate } from "@/lib/appointments/slot-time";
import { getApiScope } from "@/lib/auth/api";
import { getScopeEntitlements } from "@/lib/billing/entitlements";
import { connectToDatabase } from "@/lib/db/connect";
import { aiSuggestSchema } from "@/lib/validations/appointments";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";

type Slot = {
  startTime: string;
  endTime: string;
  isBooked?: boolean;
};

type Availability = {
  dayOfWeek: number;
  slots: Slot[];
  isAvailable: boolean;
};

type DoctorAvailabilityRecord = {
  clinicId?: unknown;
  isActive?: boolean;
  appointmentDuration?: number;
  availability?: Availability[];
  blockedDates?: { date: Date }[];
};

type AppointmentRecord = {
  appointmentDate: Date;
  startTime: string;
};

type Suggestion = {
  date: string;
  time: string;
  reason: string;
  score: number;
};

const timeWindows = {
  morning: { start: "08:00", end: "12:00", label: "morning" },
  afternoon: { start: "12:00", end: "16:00", label: "afternoon" },
  evening: { start: "16:00", end: "19:00", label: "evening" },
};

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function isWithinWindow(time: string, window: { start: string; end: string }) {
  return time >= window.start && time < window.end;
}

export async function POST(request: Request) {
  const limited = await rateLimit(request, "ai-suggest", 20, 60_000);

  if (limited) {
    return limited;
  }

  const scope = await getApiScope();
  if (!scope) {
    return unauthorized();
  }

  const entitlements = await getScopeEntitlements(scope);
  if (!entitlements.aiScheduling) {
    return forbidden("AI scheduling is not included in your current plan.");
  }

  const payload: unknown = await request.json();
  const parsed = aiSuggestSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Invalid scheduling preferences", code: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  await connectToDatabase();

  const requestedDoctorId = parseObjectId(parsed.data.doctorId);
  if (!requestedDoctorId) {
    return NextResponse.json(
      { success: false, error: "Invalid doctor", code: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  let targetDoctorId = String(requestedDoctorId);

  if (scope.role === "clinic_admin") {
    if (!scope.clinicId) {
      return forbidden();
    }
  } else if (scope.role === "solo_doctor" || scope.role === "clinic_doctor") {
    if (!scope.doctorId) {
      return forbidden();
    }
    targetDoctorId = scope.doctorId;
  } else if (scope.role !== "super_admin") {
    return forbidden();
  }

  const doctor = await Doctor.findById(targetDoctorId)
    .select("clinicId isActive appointmentDuration availability blockedDates")
    .lean<DoctorAvailabilityRecord>();

  if (!doctor || doctor.isActive === false) {
    return NextResponse.json(
      { success: false, error: "Doctor not found", code: "DOCTOR_NOT_FOUND" },
      { status: 404 },
    );
  }

  if (
    scope.role === "clinic_admin" &&
    (!doctor.clinicId || String(doctor.clinicId) !== scope.clinicId)
  ) {
    return forbidden();
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const endDate = new Date(today);
  endDate.setUTCDate(today.getUTCDate() + 14);

  const bookedAppointments = await Appointment.find({
    doctorId: targetDoctorId,
    appointmentDate: { $gte: today, $lte: endDate },
    status: { $nin: ["cancelled", "no_show"] },
  })
    .select("appointmentDate startTime")
    .lean<AppointmentRecord[]>();

  const bookedKeys = new Set(
    bookedAppointments.map((appointment) => `${toDateKey(new Date(appointment.appointmentDate))}:${appointment.startTime}`),
  );

  const window = timeWindows[parsed.data.preferences.timeOfDay];
  const blockedKeys = new Set((doctor.blockedDates ?? []).map((blocked) => toDateKey(new Date(blocked.date))));
  const suggestions: Suggestion[] = [];

  for (let offset = 0; offset <= 14; offset += 1) {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() + offset);
    const dateKey = toDateKey(date);
    if (blockedKeys.has(dateKey)) continue;

    const availability = doctor.availability?.find(
      (item) => item.dayOfWeek === date.getUTCDay() && item.isAvailable,
    );

    if (!availability) {
      continue;
    }

    for (const slot of availability.slots) {
      const slotKey = `${dateKey}:${slot.startTime}`;

      if (slot.isBooked || bookedKeys.has(slotKey) || !isWithinWindow(slot.startTime, window)) {
        continue;
      }

      const urgencyBoost = parsed.data.preferences.urgency === "asap" ? Math.max(0, 30 - offset * 2) : 10;
      const emergencyBoost =
        parsed.data.preferences.appointmentType === "emergency" && offset <= 1 ? 15 : 0;
      const score = 70 + urgencyBoost + emergencyBoost - offset;

      suggestions.push({
        date: dateKey,
        time: slot.startTime,
        reason: offset === 0 ? `Earliest available ${window.label} slot` : `Good ${window.label} slot within your preference`,
        score,
      });
    }
  }

  const accepted: Suggestion[] = [];
  for (const suggestion of suggestions.sort((a, b) => b.score - a.score)) {
    const date = parseCalendarDate(suggestion.date);
    const endTime = addMinutes(suggestion.time, doctor.appointmentDuration ?? 30);
    if (!date || !endTime) continue;

    const validation = await validateAppointmentSlot({
      doctorId: targetDoctorId,
      date,
      startTime: suggestion.time,
      endTime,
      requireAvailability: true,
    });

    if (!validation.ok) continue;
    accepted.push(suggestion);
    if (accepted.length === 3) break;
  }

  return NextResponse.json({
    success: true,
    data: { suggestions: accepted },
    message: "Scheduling suggestions generated",
  });
}
