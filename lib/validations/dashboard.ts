import { z } from "zod";
import { parseTime } from "@/lib/appointments/slot-time";
import { MEDICAL_SPECIALTIES, NIGERIAN_STATES, SERVICE_CHIPS } from "@/lib/constants";

const optionalEmail = z.email().optional().or(z.literal(""));
const time = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "Use HH:MM time")
  .refine((value) => parseTime(value) !== null, "Enter a valid time.");

export const availabilitySchema = z.object({
  dayOfWeek: z.coerce.number().min(0).max(6),
  isAvailable: z.boolean().default(true),
  slots: z.array(
    z.object({
      startTime: time,
      endTime: time,
    }),
  ),
});

export const workingHourSchema = z.object({
  day: z.string().min(3),
  openTime: time,
  closeTime: time,
  isClosed: z.boolean().default(false),
});

export const blockedDateSchema = z.object({
  date: z.coerce.date(),
  reason: z.string().max(300).optional().or(z.literal("")),
});

export const doctorOnboardingSchema = z.object({
  bio: z.string().min(20),
  consultationFee: z.coerce.number().min(0),
  appointmentDuration: z.coerce.number().min(10).max(180),
  languages: z.array(z.string()).default([]),
  services: z.array(z.string()).default([]),
  clinicName: z.string().optional(),
  street: z.string().optional(),
  city: z.string().min(2),
  state: z.enum(NIGERIAN_STATES),
  availability: z.array(availabilitySchema).min(1),
});

export const clinicOnboardingSchema = z.object({
  description: z.string().min(20),
  street: z.string().min(2),
  city: z.string().min(2),
  state: z.enum(NIGERIAN_STATES),
  services: z.array(z.enum(SERVICE_CHIPS)).min(1),
  workingHours: z.array(workingHourSchema).min(1),
  website: z.string().url().optional().or(z.literal("")),
});

const optionalText = z.string().max(2000).optional().or(z.literal(""));

export const patientSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: optionalEmail,
  phone: z.string().min(10),
  dateOfBirth: z.string().optional().or(z.literal("")),
  gender: optionalText,
  address: z
    .object({
      street: optionalText,
      city: optionalText,
      state: optionalText,
    })
    .partial()
    .optional(),
  bloodGroup: optionalText,
  genotype: optionalText,
  allergies: z.array(z.string().trim().min(1)).optional(),
  emergencyContact: z
    .object({
      name: optionalText,
      phone: optionalText,
      relationship: optionalText,
    })
    .partial()
    .optional(),
  medicalHistory: z.array(z.string().trim().min(1)).optional(),
  notes: z.string().max(8000).optional(),
});

export const patientUpdateSchema = patientSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one field to update.",
);

export const doctorCreateSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.email(),
  phone: z.string().min(10),
  specialty: z.enum(MEDICAL_SPECIALTIES),
  consultationFee: z.coerce.number().min(0).default(0),
});

export const doctorUpdateSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  specialty: z.enum(MEDICAL_SPECIALTIES).optional(),
  consultationFee: z.coerce.number().min(0).optional(),
  isActive: z.coerce.boolean().optional(),
});

export const clinicPublicPageSchema = z.object({
  description: z.string().max(2000).optional(),
  logo: z.string().url().optional().or(z.literal("")),
  coverImage: z.string().url().optional().or(z.literal("")),
  gallery: z.array(z.string().url()).optional(),
  mapEmbedUrl: z.string().url().optional().or(z.literal("")),
  tagline: z.string().max(160).optional().or(z.literal("")),
});

export const appointmentSchema = z.object({
  doctorId: z.string().min(1).optional(),
  patientId: z.string().optional(),
  patientName: z.string().min(2),
  patientPhone: z.string().min(10),
  patientEmail: optionalEmail,
  appointmentDate: z.string().min(1),
  startTime: time,
  endTime: time,
  reason: z.string().optional(),
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]).default("pending"),
  /** Create this many extra weekly copies (same weekday, same time), max 8. */
  repeatWeeks: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => {
      if (v === undefined || v === "") return 0;
      const n = typeof v === "string" ? Number(v) : v;
      if (!Number.isFinite(n)) return 0;
      return Math.max(0, Math.min(8, Math.floor(Number(n))));
    }),
});

export const serviceSchema = z.object({
  services: z.array(z.string().min(2)).min(1),
});

export const serviceItemCreateSchema = z.object({
  name: z.string().min(2).max(120),
  duration: z.coerce.number().min(5).max(480),
  price: z.coerce.number().min(0),
  description: z.string().max(2000).optional().or(z.literal("")),
  category: z.string().max(80).optional().or(z.literal("")),
  isActive: z.coerce.boolean().optional(),
});

export const appointmentStatusPatchSchema = z
  .object({
    status: z.enum(["pending", "confirmed", "completed", "cancelled", "no_show"]).optional(),
    notes: z.string().max(8000).optional(),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date in YYYY-MM-DD format.").optional(),
    startTime: time.optional(),
  })
  .refine(
    (value) => Boolean(value.status || value.notes || value.appointmentDate || value.startTime),
    "Provide a status, note, or new date/time.",
  );
