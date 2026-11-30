import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { RateLimitBucket } from "@/models/RateLimitBucket";

type Bucket = {
  count: number;
  resetAt: number;
};

/** Last-resort counters when the shared store is unavailable. */
const localBuckets = new Map<string, Bucket>();

export type RateLimitDecision = { allowed: boolean; retryAfterSeconds: number };

export function decideRateLimit(count: number, resetAt: number, limit: number, now = Date.now()): RateLimitDecision {
  if (count > limit) {
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)) };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

function limitedResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { success: false, error: "Too many requests. Please try again shortly.", code: "RATE_LIMITED" },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSeconds) },
    },
  );
}

function clientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || request.headers.get("x-real-ip") || "local";
}

function localLimit(key: string, limit: number, windowMs: number): RateLimitDecision {
  const now = Date.now();
  const current = localBuckets.get(key);
  if (!current || current.resetAt <= now) {
    localBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  current.count += 1;
  return decideRateLimit(current.count, current.resetAt, limit, now);
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

type StoredBucket = { count: number; resetAt: Date };

/** Atomic Mongo-backed counter; one increment per request across all instances. */
async function sharedLimit(key: string, limit: number, windowMs: number): Promise<RateLimitDecision> {
  await connectToDatabase();
  const now = Date.now();
  const resetAt = new Date(now + windowMs);

  const expired = await RateLimitBucket.findOneAndUpdate(
    { key, resetAt: { $lte: new Date(now) } },
    { $set: { count: 1, resetAt } },
    { new: true },
  );
  if (expired) return { allowed: true, retryAfterSeconds: 0 };

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const incremented = await RateLimitBucket.findOneAndUpdate(
      { key, resetAt: { $gt: new Date(now) } },
      { $inc: { count: 1 } },
      { new: true },
    ).lean<StoredBucket>();

    if (incremented) {
      return decideRateLimit(incremented.count, incremented.resetAt.getTime(), limit, now);
    }

    try {
      await RateLimitBucket.create({ key, count: 1, resetAt });
      return { allowed: true, retryAfterSeconds: 0 };
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      // Another instance created the bucket first; read and increment it now.
    }
  }

  return localLimit(`shared-race:${key}`, limit, windowMs);
}

export async function rateLimit(request: Request, key: string, limit = 10, windowMs = 60_000) {
  const bucketKey = `${key}:${clientIp(request)}`;

  try {
    const decision = await sharedLimit(bucketKey, limit, windowMs);
    return decision.allowed ? null : limitedResponse(decision.retryAfterSeconds);
  } catch (error) {
    // Availability beats perfect accounting: a database outage must not take
    // down public booking. The fallback stays per-instance for that window.
    console.error("[rate-limit] shared store unavailable; using local counters", error);
    const decision = localLimit(bucketKey, limit, windowMs);
    return decision.allowed ? null : limitedResponse(decision.retryAfterSeconds);
  }
}
