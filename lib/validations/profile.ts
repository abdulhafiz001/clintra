import { z } from "zod";
import { CLINIC_TYPES, MEDICAL_SPECIALTIES, NIGERIAN_STATES } from "@/lib/constants";
import { workingHourSchema } from "@/lib/validations/dashboard";
import { aiPersonaSchema, notificationPreferencesSchema } from "@/lib/validations/doctor-settings";

const optionalUrl = z.string().url().optional().or(z.literal(""));

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z.string().min(8, "New password must be at least 8 characters."),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const doctorProfilePatchSchema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  bio: z.string().max(4000).optional().or(z.literal("")),
  photo: optionalUrl,
  specialty: z.enum(MEDICAL_SPECIALTIES).optional(),
  consultationFee: z.coerce.number().min(0).optional(),
  appointmentDuration: z.coerce.number().min(10).max(180).optional(),
  experience: z.coerce.number().min(0).max(60).optional(),
  languages: z.array(z.string().min(2)).max(12).optional(),
  address: z
    .object({
      street: z.string().max(200).optional().or(z.literal("")),
      city: z.string().min(2).optional(),
      state: z.enum(NIGERIAN_STATES).optional(),
    })
    .optional(),
  notificationPreferences: notificationPreferencesSchema.optional(),
  aiPersona: aiPersonaSchema.optional(),
});

export const clinicProfilePatchSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.email().optional(),
  phone: z.string().min(10).optional(),
  type: z.enum(CLINIC_TYPES).optional(),
  description: z.string().max(4000).optional().or(z.literal("")),
  logo: optionalUrl,
  address: z
    .object({
      street: z.string().max(200).optional().or(z.literal("")),
      city: z.string().min(2).optional(),
      state: z.enum(NIGERIAN_STATES).optional(),
      lga: z.string().max(120).optional().or(z.literal("")),
    })
    .optional(),
  workingHours: z.array(workingHourSchema).min(1).max(7).optional(),
  socialLinks: z
    .object({
      website: optionalUrl,
      facebook: optionalUrl,
      instagram: optionalUrl,
      twitter: optionalUrl,
    })
    .optional(),
  notificationPreferences: notificationPreferencesSchema.optional(),
});
