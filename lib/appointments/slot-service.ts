import { Appointment } from "@/models/Appointment";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { dateKey, parseTime, timesOverlap } from "./slot-time";

type AvailabilitySlot = { startTime: string; endTime: string; isBooked?: boolean };
type AvailabilityDay = { dayOfWeek: number; isAvailable?: boolean; slots: AvailabilitySlot[] };
type BlockedDate = { date: Date };

type SlotDoctor = {
  _id: unknown;
  userId: unknown;
  clinicId?: unknown | null;
  firstName: string;
  lastName: string;
  email?: string;
  isActive?: boolean;
  appointmentDuration?: number;
  availability?: AvailabilityDay[];
  blockedDates?: BlockedDate[];
  notificationPreferences?: Record<string, boolean>;
};

export type SlotValidationInput = {
  doctorId: string;
  date: Date;
  startTime: string;
  endTime: string;
  excludeAppointmentId?: string;
  /** Public booking must fit the published availability; staff creation only needs conflict checks. */
  requireAvailability?: boolean;
};

export type SlotValidationResult =
  | { ok: true; doctor: SlotDoctor }
  | { ok: false; error: string; status?: number };

function isWithinAvailability(day: AvailabilityDay | undefined, startTime: string, endTime: string) {
  if (!day || day.isAvailable === false) return false;
  return (day.slots ?? []).some(
    (slot) =>
      slot.isBooked !== true &&
      parseTime(slot.startTime) !== null &&
      parseTime(slot.endTime) !== null &&
      startTime >= slot.startTime &&
      endTime <= slot.endTime &&
      timesOverlap(startTime, endTime, slot.startTime, slot.endTime),
  );
}

/**
 * Central scheduling rules used by public booking, staff appointment creation and rescheduling.
 * Date/time formats, doctor/clinic status, blocked dates, availability and overlaps are checked here.
 */
export async function validateAppointmentSlot(input: SlotValidationInput): Promise<SlotValidationResult> {
  const parsedStart = parseTime(input.startTime);
  const parsedEnd = parseTime(input.endTime);
  if (!parsedStart || !parsedEnd || parsedEnd.minutes <= parsedStart.minutes) {
    return { ok: false, error: "Enter a valid start and end time." };
  }

  const doctor = await Doctor.findById(input.doctorId)
    .select(
      "_id userId clinicId firstName lastName email isActive appointmentDuration availability blockedDates notificationPreferences",
    )
    .lean<SlotDoctor>();

  if (!doctor || doctor.isActive === false) {
    return { ok: false, error: "This doctor is not accepting appointments.", status: 404 };
  }

  if (doctor.clinicId) {
    const clinic = await Clinic.findOne({ _id: doctor.clinicId, isSuspended: { $ne: true } })
      .select("_id")
      .lean();
    if (!clinic) return { ok: false, error: "This clinic is not accepting appointments.", status: 404 };
  }

  const key = dateKey(input.date);
  if ((doctor.blockedDates ?? []).some((blocked) => dateKey(blocked.date) === key)) {
    return { ok: false, error: "This date is not available for appointments." };
  }

  if (input.requireAvailability) {
    const day = (doctor.availability ?? []).find((entry) => entry.dayOfWeek === input.date.getUTCDay());
    if (!isWithinAvailability(day, input.startTime, input.endTime)) {
      return { ok: false, error: "Choose a time within the doctor's published availability." };
    }
  }

  const query: Record<string, unknown> = {
    doctorId: doctor._id,
    appointmentDate: input.date,
    startTime: { $lt: input.endTime },
    endTime: { $gt: input.startTime },
    status: { $nin: ["cancelled", "no_show"] },
  };
  if (input.excludeAppointmentId) {
    // Mongoose will cast a valid id; callers pass ids from their own tenant-scoped record.
    query._id = { $ne: input.excludeAppointmentId };
  }

  const clash = await Appointment.findOne(query).select("_id").lean();
  if (clash) return { ok: false, error: "This time slot is no longer available." };

  return { ok: true, doctor };
}
