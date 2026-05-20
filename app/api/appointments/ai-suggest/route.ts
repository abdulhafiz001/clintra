import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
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
  availability?: Availability[];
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
  const limited = rateLimit(request, "ai-suggest", 20, 60_000);

  if (limited) {
    return limited;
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

  const { doctorId, preferences } = parsed.data;
  const doctor = await Doctor.findById(doctorId).lean<DoctorAvailabilityRecord>();

  if (!doctor) {
    return NextResponse.json(
      { success: false, error: "Doctor not found", code: "DOCTOR_NOT_FOUND" },
      { status: 404 },
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = new Date(today);
  endDate.setDate(today.getDate() + 14);

  const bookedAppointments = await Appointment.find({
    doctorId,
    appointmentDate: { $gte: today, $lte: endDate },
    status: { $nin: ["cancelled", "no_show"] },
  })
    .select("appointmentDate startTime")
    .lean<AppointmentRecord[]>();

  const bookedKeys = new Set(
    bookedAppointments.map((appointment) => `${toDateKey(new Date(appointment.appointmentDate))}:${appointment.startTime}`),
  );

  const window = timeWindows[preferences.timeOfDay];
  const suggestions: Suggestion[] = [];

  for (let offset = 0; offset <= 14; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);

    const availability = doctor.availability?.find(
      (item) => item.dayOfWeek === date.getDay() && item.isAvailable,
    );

    if (!availability) {
      continue;
    }

    for (const slot of availability.slots) {
      const dateKey = toDateKey(date);
      const slotKey = `${dateKey}:${slot.startTime}`;

      if (slot.isBooked || bookedKeys.has(slotKey) || !isWithinWindow(slot.startTime, window)) {
        continue;
      }

      const urgencyBoost = preferences.urgency === "asap" ? Math.max(0, 30 - offset * 2) : 10;
      const emergencyBoost = preferences.appointmentType === "emergency" && offset <= 1 ? 15 : 0;
      const score = 70 + urgencyBoost + emergencyBoost - offset;

      suggestions.push({
        date: dateKey,
        time: slot.startTime,
        reason: offset === 0 ? `Earliest available ${window.label} slot` : `Good ${window.label} slot within your preference`,
        score,
      });
    }
  }

  return NextResponse.json({
    success: true,
    data: {
      suggestions: suggestions.sort((a, b) => b.score - a.score).slice(0, 3),
    },
    message: "Scheduling suggestions generated",
  });
}
