import { describe, expect, test } from "bun:test";
import {
  addMinutes,
  dateKey,
  parseCalendarDate,
  parseTime,
  timesOverlap,
} from "./slot-time";

describe("appointment time helpers", () => {
  test("accepts only HH:MM times", () => {
    expect(parseTime("09:00")).toEqual({ minutes: 540 });
    expect(parseTime("9:00")).toBeNull();
    expect(parseTime("24:00")).toBeNull();
    expect(parseTime("09:60")).toBeNull();
  });

  test("adds duration and rolls over midnight", () => {
    expect(addMinutes("09:00", 30)).toBe("09:30");
    expect(addMinutes("23:45", 30)).toBe("00:15");
    expect(addMinutes("09:00", 0)).toBeNull();
  });

  test("accepts only real calendar dates", () => {
    expect(parseCalendarDate("2026-12-01")?.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(parseCalendarDate("2026-02-30")).toBeNull();
    expect(parseCalendarDate("01/12/2026")).toBeNull();
  });

  test("normalises blocked date keys", () => {
    expect(dateKey(new Date("2026-12-01T14:30:00.000Z"))).toBe("2026-12-01");
  });

  test("detects partial overlaps, not just equal start times", () => {
    expect(timesOverlap("09:00", "09:30", "09:15", "09:45")).toBe(true);
    expect(timesOverlap("09:00", "09:30", "09:30", "10:00")).toBe(false);
    expect(timesOverlap("10:00", "10:30", "09:00", "11:00")).toBe(true);
  });
});
