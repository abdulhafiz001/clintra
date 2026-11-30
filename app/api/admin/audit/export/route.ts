import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized } from "@/lib/api/responses";
import { auditRowsToCsv, type AuditExportRow } from "@/lib/admin/audit-export";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { ActivityLog } from "@/models/ActivityLog";

export async function GET(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (scope.role !== "super_admin") return forbidden("Platform administrator access is required.");

    const requestedLimit = Number(new URL(request.url).searchParams.get("limit") ?? 1000);
    const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 5000) : 1000;

    await connectToDatabase();
    const rows = await ActivityLog.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean<AuditExportRow[]>();

    const csv = auditRowsToCsv(rows);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="clintra-audit-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return serverError(error, "Unable to export audit history.");
  }
}
