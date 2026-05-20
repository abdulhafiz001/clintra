import { model, models, Schema, Types, type InferSchemaType } from "mongoose";

const serviceItemSchema = new Schema(
  {
    doctorId: { type: Types.ObjectId, ref: "Doctor" },
    clinicId: { type: Types.ObjectId, ref: "Clinic" },
    name: { type: String, required: true, trim: true },
    duration: { type: Number, required: true, min: 5, max: 480 },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

serviceItemSchema.index({ doctorId: 1, name: 1 });
serviceItemSchema.index({ clinicId: 1, name: 1 });

export type ServiceItemDocument = InferSchemaType<typeof serviceItemSchema>;

export const ServiceItem = models.ServiceItem || model("ServiceItem", serviceItemSchema);
