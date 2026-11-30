import { z } from "zod";
import { CLINIC_TYPES, MEDICAL_SPECIALTIES, NIGERIAN_STATES } from "@/lib/constants";
import { isPlanKey } from "@/lib/plans";
import { nigerianPhoneSchema, requiredEmailSchema } from "@/lib/validations/contact-fields";

const selectedPlanKey = z.string().refine(isPlanKey, "Invalid plan selection").optional();

const password = z.string().min(8, "Password must be at least 8 characters");
const acceptedCheckbox = z.boolean().refine((value) => value, "This confirmation is required");

export const clinicRegistrationSchema = z.object({
  clinicName: z.string().min(2),
  clinicEmail: requiredEmailSchema,
  phone: nigerianPhoneSchema,
  clinicType: z.enum(CLINIC_TYPES),
  state: z.enum(NIGERIAN_STATES),
  city: z.string().min(2),
  adminFullName: z.string().min(2),
  password,
  confirmPassword: password,
  acceptedTerms: acceptedCheckbox,
  confirmedRealClinic: acceptedCheckbox,
  planKey: selectedPlanKey,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const doctorRegistrationSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: requiredEmailSchema,
  phone: nigerianPhoneSchema,
  specialty: z.enum(MEDICAL_SPECIALTIES),
  yearsOfExperience: z.coerce.number().min(0),
  state: z.enum(NIGERIAN_STATES),
  city: z.string().min(2),
  password,
  confirmPassword: password,
  acceptedTerms: acceptedCheckbox,
  confirmedPractitioner: acceptedCheckbox,
  planKey: selectedPlanKey,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: requiredEmailSchema,
  password: z.string().min(1, "Enter your password."),
});

export const forgotPasswordSchema = z.object({
  email: requiredEmailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16),
  password,
  confirmPassword: password,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const setPasswordSchema = resetPasswordSchema;
