import { model, models, Schema, Types, type InferSchemaType } from "mongoose";

export const appointmentTypes = ["consultation", "follow_up", "procedure", "checkup", "emergency"] as const;
export const appointmentStatuses = ["pending", "confirmed", "completed", "cancelled", "no_show"] as const;

const appointmentSchema = new Schema(
  {
    clinicId: { type: Types.ObjectId, ref: "Clinic" },
    doctorId: { type: Types.ObjectId, ref: "Doctor", required: true },
    patientId: { type: Types.ObjectId, ref: "Patient" },
    patientName: { type: String, required: true },
    patientPhone: { type: String, required: true },
    patientEmail: String,
    appointmentDate: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    type: { type: String, enum: appointmentTypes, default: "consultation" },
    status: { type: String, enum: appointmentStatuses, default: "pending" },
    reason: String,
    notes: String,
    isAIScheduled: { type: Boolean, default: false },
    reminderSent: { type: Boolean, default: false },
    /** Secret token used by the public manage-booking link sent in reminders. */
    manageToken: { type: String, index: true },
    /** Set atomically before sending so overlapping cron runs cannot double-send. */
    reminderClaimedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type AppointmentDocument = InferSchemaType<typeof appointmentSchema>;

export const Appointment = models.Appointment || model("Appointment", appointmentSchema);
