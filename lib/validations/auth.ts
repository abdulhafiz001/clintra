import { z } from "zod";
import { CLINIC_TYPES, MEDICAL_SPECIALTIES, NIGERIAN_STATES } from "@/lib/constants";

const nigerianPhone = z
  .string()
  .regex(/^(\+234|0)[789][01]\d{8}$/, "Enter a valid Nigerian phone number");

const password = z.string().min(8, "Password must be at least 8 characters");
const acceptedCheckbox = z.boolean().refine((value) => value, "This confirmation is required");

export const clinicRegistrationSchema = z.object({
  clinicName: z.string().min(2),
  clinicEmail: z.email(),
  phone: nigerianPhone,
  clinicType: z.enum(CLINIC_TYPES),
  state: z.enum(NIGERIAN_STATES),
  city: z.string().min(2),
  adminFullName: z.string().min(2),
  password,
  confirmPassword: password,
  acceptedTerms: acceptedCheckbox,
  confirmedRealClinic: acceptedCheckbox,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const doctorRegistrationSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.email(),
  phone: nigerianPhone,
  specialty: z.enum(MEDICAL_SPECIALTIES),
  yearsOfExperience: z.coerce.number().min(0),
  state: z.enum(NIGERIAN_STATES),
  city: z.string().min(2),
  password,
  confirmPassword: password,
  acceptedTerms: acceptedCheckbox,
  confirmedPractitioner: acceptedCheckbox,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16),
  password,
  confirmPassword: password,
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
