import { z } from "zod";

export const aiSuggestSchema = z.object({
  doctorId: z.string().min(1),
  preferences: z.object({
    timeOfDay: z.enum(["morning", "afternoon", "evening"]),
    urgency: z.enum(["asap", "this_week", "flexible"]),
    appointmentType: z.enum(["first_visit", "follow_up", "emergency", "routine_checkup"]),
  }),
});

export const publicBookingSchema = z.object({
  doctorId: z.string().min(1),
  appointmentDate: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(10),
  email: z.email().optional().or(z.literal("")),
  reason: z.string().min(4),
  notes: z.string().optional(),
  isNewPatient: z.boolean(),
});
