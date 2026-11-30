import type { z } from "zod";
import type { patientSchema } from "@/lib/validations/dashboard";

export type PatientInput = z.infer<typeof patientSchema>;

function clean<T>(value: T | undefined): T | undefined {
  if (value === undefined || value === "") return undefined;
  return value;
}

/** Converts validated form strings into the shapes stored by the Patient schema. */
export function toPatientDocument(input: Partial<PatientInput>): Record<string, unknown> {
  const document: Record<string, unknown> = {};
  if (input.firstName !== undefined) document.firstName = input.firstName;
  if (input.lastName !== undefined) document.lastName = input.lastName;
  if (input.phone !== undefined) document.phone = input.phone;

  const email = clean(input.email);
  if (email) document.email = email;

  const dateOfBirth = clean(input.dateOfBirth);
  if (dateOfBirth) {
    const parsed = new Date(dateOfBirth);
    if (!Number.isNaN(parsed.getTime())) document.dateOfBirth = parsed;
  }

  const gender = clean(input.gender);
  if (gender) document.gender = gender;

  if (input.address) {
    const address = {
      street: clean(input.address.street),
      city: clean(input.address.city),
      state: clean(input.address.state),
    };
    if (Object.values(address).some(Boolean)) document.address = address;
  }

  const bloodGroup = clean(input.bloodGroup);
  if (bloodGroup) document.bloodGroup = bloodGroup;

  const genotype = clean(input.genotype);
  if (genotype) document.genotype = genotype;

  if (input.allergies?.length) document.allergies = input.allergies;
  if (input.medicalHistory?.length) document.medicalHistory = input.medicalHistory;

  if (input.emergencyContact) {
    const emergencyContact = {
      name: clean(input.emergencyContact.name),
      phone: clean(input.emergencyContact.phone),
      relationship: clean(input.emergencyContact.relationship),
    };
    if (Object.values(emergencyContact).some(Boolean)) document.emergencyContact = emergencyContact;
  }

  if (input.notes !== undefined) document.notes = input.notes;
  return document;
}
