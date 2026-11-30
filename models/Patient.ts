import { model, models, Schema, Types, type InferSchemaType } from "mongoose";

const patientSchema = new Schema(
  {
    clinicId: { type: Types.ObjectId, ref: "Clinic" },
    doctorId: { type: Types.ObjectId, ref: "Doctor" },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: String,
    phone: { type: String, required: true },
    dateOfBirth: Date,
    gender: String,
    address: {
      street: String,
      city: String,
      state: String,
    },
    bloodGroup: String,
    genotype: String,
    allergies: [{ type: String }],
    emergencyContact: {
      name: String,
      phone: String,
      relationship: String,
    },
    medicalHistory: [{ type: String }],
    notes: String,
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type PatientDocument = InferSchemaType<typeof patientSchema>;

export const Patient = models.Patient || model("Patient", patientSchema);
