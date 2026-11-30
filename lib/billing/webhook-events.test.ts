import { describe, expect, test } from "bun:test";
import { audienceMatches, classifyBillingEvent, expiryForEvent } from "../../app/api/billing/webhook/route";

describe("billing webhook event mapping", () => {
  test("maps renewal, failure, cancel, refund and dispute events", () => {
    expect(classifyBillingEvent("charge.success")).toBe("activate");
    expect(classifyBillingEvent("subscription.renewed")).toBe("activate");
    expect(classifyBillingEvent("invoice.failed")).toBe("fail");
    expect(classifyBillingEvent("subscription.disable")).toBe("cancel");
    expect(classifyBillingEvent("refund.created")).toBe("refund");
    expect(classifyBillingEvent("dispute.create")).toBe("dispute");
    expect(classifyBillingEvent("something.unrelated")).toBe("ignore");
  });

  test("expiry is deterministic when the provider supplies paid_at", () => {
    const first = expiryForEvent("clinic_growth_monthly", "2026-11-30T06:00:00.000Z");
    const second = expiryForEvent("clinic_growth_monthly", "2026-11-30T06:00:00.000Z");
    expect(first.toISOString()).toBe(second.toISOString());
    expect(first.toISOString()).toBe("2026-12-30T06:00:00.000Z");
  });

  test("plan audience must match the target record", () => {
    expect(audienceMatches("clinic_starter_monthly", { type: "clinic", id: "1" })).toBe(true);
    expect(audienceMatches("clinic_starter_monthly", { type: "doctor", id: "1" })).toBe(false);
    expect(audienceMatches("solo_monthly", { type: "doctor", id: "1" }, "solo_doctor")).toBe(true);
    expect(audienceMatches("solo_monthly", { type: "doctor", id: "1" }, "clinic_admin")).toBe(false);
  });
});
