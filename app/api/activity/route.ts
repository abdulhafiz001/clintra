import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { ActivityLog } from "@/models/ActivityLog";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();

    await connectToDatabase();

    if (scope.role === "super_admin") {
      const items = await ActivityLog.find({})
        .sort({ createdAt: -1 })
        .limit(200)
        .lean();
      return NextResponse.json({ success: true, data: items });
    }

    const filter: Record<string, string> = {};
    if (scope.clinicId) {
      filter.clinicId = scope.clinicId;
    } else if (scope.doctorId) {
      filter.doctorId = scope.doctorId;
    } else {
      return forbidden("A clinic or doctor profile is required.");
    }

    const items = await ActivityLog.find(filter).sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ success: true, data: items });
  } catch (error) {
    return serverError(error, "Unable to fetch activity.");
  }
}
