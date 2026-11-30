import { z } from "zod";

export const NIGERIAN_PHONE_REGEX = /^(\+234|0)[789][01]\d{8}$/;

export const nigerianPhoneSchema = z
  .string()
  .trim()
  .regex(NIGERIAN_PHONE_REGEX, "Enter a valid Nigerian phone number.");

export const optionalEmailSchema = z
  .string()
  .trim()
  .refine((value) => value === "" || z.email().safeParse(value).success, {
    message: "Enter a valid email address.",
  });

export const requiredEmailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .refine((value) => z.email().safeParse(value).success, {
    message: "Enter a valid email address.",
  });

export type BookingContactErrors = {
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
};

export function validateBookingContact(input: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
}): { valid: boolean; errors: BookingContactErrors } {
  const errors: BookingContactErrors = {};
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const phone = input.phone.trim();
  const email = input.email.trim();

  if (firstName.length < 2) {
    errors.firstName = "Enter your first name.";
  }
  if (lastName.length < 2) {
    errors.lastName = "Enter your last name.";
  }
  if (!NIGERIAN_PHONE_REGEX.test(phone)) {
    errors.phone = "Enter a valid Nigerian phone number.";
  }
  if (email && !z.email().safeParse(email).success) {
    errors.email = "Enter a valid email address.";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
