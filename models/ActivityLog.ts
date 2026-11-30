import { model, models, Schema, Types, type InferSchemaType } from "mongoose";

const activityLogSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    clinicId: { type: Types.ObjectId, ref: "Clinic", index: true },
    doctorId: { type: Types.ObjectId, ref: "Doctor", index: true },
    action: { type: String, required: true },
    entityType: { type: String },
    entityId: { type: String },
    summary: { type: String },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

activityLogSchema.index({ clinicId: 1, createdAt: -1 });
activityLogSchema.index({ doctorId: 1, createdAt: -1 });

// Audit history is retained for a year, then removed automatically. Override
// with AUDIT_RETENTION_DAYS when a deployment needs a different window.
const retentionDays = Number(process.env.AUDIT_RETENTION_DAYS ?? 365);
if (Number.isFinite(retentionDays) && retentionDays > 0) {
  activityLogSchema.index(
    { createdAt: 1 },
    { expireAfterSeconds: Math.floor(retentionDays * 24 * 60 * 60) },
  );
}

export type ActivityLogDocument = InferSchemaType<typeof activityLogSchema>;

export const ActivityLog = models.ActivityLog || model("ActivityLog", activityLogSchema);
