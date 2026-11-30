import { describe, expect, mock, spyOn, test } from "bun:test";
import { decideRateLimit } from "./rate-limit";

describe("rate limit decisions", () => {
  test("allows requests inside the limit", () => {
    expect(decideRateLimit(1, 60_000, 5, 0)).toEqual({ allowed: true, retryAfterSeconds: 0 });
    expect(decideRateLimit(5, 60_000, 5, 0).allowed).toBe(true);
  });

  test("blocks requests over the limit with a retry window", () => {
    const decision = decideRateLimit(6, 65_000, 5, 5_000);
    expect(decision.allowed).toBe(false);
    expect(decision.retryAfterSeconds).toBe(60);
  });

  test("fails open when the shared store is unavailable", async () => {
    mock.module("../db/connect", () => ({
      connectToDatabase: async () => {
        throw new Error("database unavailable");
      },
    }));
    const errorLog = spyOn(console, "error").mockImplementation(() => undefined);
    const { rateLimit } = await import("./rate-limit");
    const request = new Request("https://clintra.com/api/public/bookings", {
      headers: { "x-forwarded-for": "203.0.113.4" },
    });

    expect(await rateLimit(request, "fail-open-probe", 5, 60_000)).toBeNull();
    errorLog.mockRestore();
  });
});
