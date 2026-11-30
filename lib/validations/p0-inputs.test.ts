import { describe, expect, test } from "bun:test";
import { toPatientDocument } from "../patients/patient-input";
import { publicBookingSchema } from "./appointments";
import { patientUpdateSchema } from "./dashboard";

const validBooking = {
  doctorId: "doctor-1",
  appointmentDate: "2026-12-01",
  startTime: "09:00",
  firstName: "Ada",
  lastName: "Okafor",
  phone: "+2348012345678",
  email: "ada@example.com",
  reason: "Headache follow-up",
};

describe("P0 input validation", () => {
  test("public booking rejects malformed date and time formats", () => {
    expect(publicBookingSchema.safeParse(validBooking).success).toBe(true);
    expect(publicBookingSchema.safeParse({ ...validBooking, appointmentDate: "01/12/2026" }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...validBooking, startTime: "9am" }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...validBooking, appointmentDate: "2026-02-30" }).success).toBe(false);
  });

  test("public booking ignores client end time and removed isNewPatient field", () => {
    const parsed = publicBookingSchema.safeParse({
      ...validBooking,
      endTime: "17:00",
      isNewPatient: true,
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).not.toHaveProperty("isNewPatient");
    }
  });

  test("patient update requires at least one field", () => {
    expect(patientUpdateSchema.safeParse({}).success).toBe(false);
    expect(patientUpdateSchema.safeParse({ notes: "Checked today" }).success).toBe(true);
  });

  test("patient input maps clinical fields into schema shapes", () => {
    const doc = toPatientDocument({
      firstName: "Ada",
      lastName: "Okafor",
      phone: "+2348012345678",
      dateOfBirth: "1992-05-12",
      allergies: ["penicillin"],
      medicalHistory: ["asthma"],
      emergencyContact: { name: "Chidi", phone: "+2348099999999" },
      notes: "Prefers morning visits",
    });
    expect(doc.dateOfBirth).toBeInstanceOf(Date);
    expect(doc.allergies).toEqual(["penicillin"]);
    expect(doc.medicalHistory).toEqual(["asthma"]);
    expect(doc.emergencyContact).toEqual({ name: "Chidi", phone: "+2348099999999", relationship: undefined });
    expect(doc.notes).toBe("Prefers morning visits");
  });
});
