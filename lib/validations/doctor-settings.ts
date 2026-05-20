import { z } from "zod";
import { availabilitySchema, blockedDateSchema } from "@/lib/validations/dashboard";

export const notificationPreferencesSchema = z.object({
  emailBooking: z.boolean().optional(),
  emailCancellation: z.boolean().optional(),
  emailReminder: z.boolean().optional(),
  smsBooking: z.boolean().optional(),
  smsReminder: z.boolean().optional(),
});

export const aiPersonaSchema = z.object({
  tone: z.enum(["professional", "friendly", "casual"]).optional(),
  practiceDescription: z.string().max(4000).optional(),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).max(40).optional(),
});

export const landingPageSettingsSchema = z.object({
  headline: z.string().max(160).optional().or(z.literal("")),
  subheading: z.string().max(2000).optional().or(z.literal("")),
  metaDescription: z.string().max(320).optional().or(z.literal("")),
});

export { availabilitySchema, blockedDateSchema };
