export type AuditExportRow = {
  createdAt: unknown;
  action: unknown;
  entityType: unknown;
  entityId: unknown;
  summary: unknown;
  userId: unknown;
  clinicId: unknown;
  doctorId: unknown;
};

function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  // Spreadsheet formula injection: a cell that starts with a formula marker
  // must be treated as text when the export is opened in Excel/Sheets.
  if (/^[\t\r\n *=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function auditRowsToCsv(rows: AuditExportRow[]): string {
  const header = ["createdAt", "action", "entityType", "entityId", "summary", "userId", "clinicId", "doctorId"];
  const lines = rows.map((row) =>
    header
      .map((field) => cell(row[field as keyof AuditExportRow]))
      .join(","),
  );
  return [header.join(","), ...lines].join("\r\n");
}
