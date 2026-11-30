import { model, models, Schema } from "mongoose";

/**
 * Shared rate-limit counters. A unique key and an atomic increment make the
 * count correct across serverless instances; the TTL index removes old buckets.
 */
const rateLimitBucketSchema = new Schema({
  key: { type: String, required: true, unique: true, index: true },
  count: { type: Number, required: true, default: 1 },
  resetAt: { type: Date, required: true },
});

rateLimitBucketSchema.index({ resetAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimitBucket =
  models.RateLimitBucket || model("RateLimitBucket", rateLimitBucketSchema);
