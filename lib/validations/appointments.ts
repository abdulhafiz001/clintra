import { z } from "zod";
import { parseCalendarDate, parseTime } from "@/lib/appointments/slot-time";
import { nigerianPhoneSchema, optionalEmailSchema } from "@/lib/validations/contact-fields";

export const aiSuggestSchema = z.object({
  doctorId: z.string().min(1),
  preferences: z.object({
    timeOfDay: z.enum(["morning", "afternoon", "evening"]),
    urgency: z.enum(["asap", "this_week", "flexible"]),
    appointmentType: z.enum(["first_visit", "follow_up", "emergency", "routine_checkup"]),
  }),
});

const calendarDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date in YYYY-MM-DD format.")
  .refine((value) => parseCalendarDate(value) !== null, "Enter a real date.");

const clockTime = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "Use HH:MM time")
  .refine((value) => parseTime(value) !== null, "Enter a valid time.");

export const publicBookingSchema = z.object({
  doctorId: z.string().min(1),
  appointmentDate: calendarDate,
  startTime: clockTime,
  /** Accepted for display continuity but never trusted; the server derives the end time. */
  endTime: clockTime.optional(),
  firstName: z.string().trim().min(2, "Enter your first name."),
  lastName: z.string().trim().min(2, "Enter your last name."),
  phone: nigerianPhoneSchema,
  email: optionalEmailSchema,
  reason: z.string().min(4),
  notes: z.string().optional(),
});
