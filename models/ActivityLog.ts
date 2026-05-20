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

export type ActivityLogDocument = InferSchemaType<typeof activityLogSchema>;

export const ActivityLog = models.ActivityLog || model("ActivityLog", activityLogSchema);
