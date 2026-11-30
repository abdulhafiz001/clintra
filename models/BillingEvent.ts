import { model, models, Schema } from "mongoose";

/**
 * One row per provider event. Unique eventId makes webhook retries harmless:
 * a repeated charge or renewal cannot extend the same entitlement twice.
 */
const billingEventSchema = new Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, required: true },
    reference: String,
    planKey: String,
    outcome: { type: String, required: true },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export const BillingEvent = models.BillingEvent || model("BillingEvent", billingEventSchema);
