import { describe, expect, test } from "bun:test";
import { resolveSafeCallbackUrl } from "../auth/callback-url";
import { resolvePlanKeyForAudience } from "../plans";
import { evaluateEntitlements } from "./entitlements";

const NOW = new Date("2026-11-30T00:00:00.000Z");

describe("entitlement decisions", () => {
  test("an active paid plan uses its own capabilities", () => {
    const result = evaluateEntitlements(
      {
        subscriptionStatus: "active",
        subscriptionPlan: "clinic_growth_monthly",
        subscriptionExpiry: new Date("2027-01-01T00:00:00.000Z"),
      },
      NOW,
    );

    expect(result.status).toBe("active");
    expect(result.doctorSeats).toBe(10);
    expect(result.advancedAnalytics).toBe(true);
    expect(result.aiScheduling).toBe(true);
  });

  test("an expired paid plan grants nothing", () => {
    const result = evaluateEntitlements(
      {
        subscriptionStatus: "active",
        subscriptionPlan: "clinic_starter_monthly",
        subscriptionExpiry: new Date("2026-11-01T00:00:00.000Z"),
      },
      NOW,
    );

    expect(result.status).toBe("expired");
    expect(result.doctorSeats).toBe(0);
    expect(result.advancedAnalytics).toBe(false);
  });

  test("a live trial grants trial capabilities only", () => {
    const result = evaluateEntitlements(
      { subscriptionStatus: "trial", subscriptionPlan: "trial", trialEndDate: new Date("2026-12-05T00:00:00.000Z") },
      NOW,
    );

    expect(result.status).toBe("trial");
    expect(result.doctorSeats).toBe(2);
    expect(result.advancedAnalytics).toBe(false);
  });

  test("suspended accounts never get access", () => {
    const result = evaluateEntitlements(
      {
        isSuspended: true,
        subscriptionStatus: "active",
        subscriptionPlan: "clinic_enterprise_monthly",
        subscriptionExpiry: new Date("2027-01-01T00:00:00.000Z"),
      },
      NOW,
    );

    expect(result.status).toBe("suspended");
    expect(result.doctorSeats).toBe(0);
  });

  test("legacy paid doctors keep their expiry in trialEndDate", () => {
    const result = evaluateEntitlements(
      {
        subscriptionStatus: "active",
        subscriptionPlan: "solo_yearly",
        trialEndDate: new Date("2027-01-01T00:00:00.000Z"),
      },
      NOW,
    );

    expect(result.status).toBe("active");
    expect(result.prioritySupport).toBe(true);
  });
});

describe("callback URL safety", () => {
  const origin = "https://clintra.com";

  test("accepts a same-origin path", () => {
    expect(resolveSafeCallbackUrl("/dashboard/clinic?tab=staff", "clinic_admin", origin)).toBe(
      "/dashboard/clinic?tab=staff",
    );
  });

  test("rejects protocol-relative and backslash URLs", () => {
    expect(resolveSafeCallbackUrl("//evil.com", "clinic_admin", origin)).toBe("/dashboard/clinic");
    expect(resolveSafeCallbackUrl("/\\evil.com", "clinic_admin", origin)).toBe("/dashboard/clinic");
  });

  test("rejects absolute external URLs", () => {
    expect(resolveSafeCallbackUrl("https://evil.com/login", "solo_doctor", origin)).toBe("/dashboard/doctor");
  });

  test("falls back to the role path for missing or malformed values", () => {
    expect(resolveSafeCallbackUrl(null, "clinic_doctor", origin)).toBe("/dashboard/doctor");
    expect(resolveSafeCallbackUrl("dashboard/clinic", "super_admin", origin)).toBe("/dashboard");
  });
});

describe("plan key audience validation", () => {
  test("a clinic plan is not accepted on doctor signup", () => {
    expect(resolvePlanKeyForAudience("clinic_growth_monthly", "clinic")).toBe("clinic_growth_monthly");
    expect(resolvePlanKeyForAudience("clinic_growth_monthly", "solo")).toBeUndefined();
  });

  test("unknown plan keys are ignored", () => {
    expect(resolvePlanKeyForAudience("enterprise_for_free", "clinic")).toBeUndefined();
  });
});
