import { describe, expect, test } from "bun:test";
import { auditRowsToCsv } from "./audit-export";

describe("audit CSV export", () => {
  test("escapes quotes and spreadsheet formula markers", () => {
    const csv = auditRowsToCsv([
      {
        createdAt: "2026-11-30",
        action: "=HYPERLINK(\"evil\")",
        entityType: "patient",
        entityId: "1",
        summary: " Said \"hello\"",
        userId: "2",
        clinicId: "",
        doctorId: "",
      },
    ]);

    expect(csv).toContain("'=HYPERLINK(\"\"evil\"\")");
    expect(csv).toContain("\"' Said \"\"hello\"\"\"");
    expect(csv.split("\r\n")).toHaveLength(2);
  });
});
