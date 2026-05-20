import { connectToDatabase } from "@/lib/db/connect";
import type { ApiScope } from "@/lib/auth/api";
import { ActivityLog } from "@/models/ActivityLog";
import { Types } from "mongoose";

type LogInput = {
  userId: string;
  action: string;
  entityType?: string;
  entityId?: string;
  summary?: string;
  metadata?: Record<string, unknown>;
  clinicId?: string;
  doctorId?: string;
};

export async function logActivity(input: LogInput) {
  if (!Types.ObjectId.isValid(input.userId)) {
    return;
  }
  try {
    await connectToDatabase();
    await ActivityLog.create({
      userId: new Types.ObjectId(input.userId),
      clinicId: input.clinicId && Types.ObjectId.isValid(input.clinicId) ? new Types.ObjectId(input.clinicId) : undefined,
      doctorId: input.doctorId && Types.ObjectId.isValid(input.doctorId) ? new Types.ObjectId(input.doctorId) : undefined,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      metadata: input.metadata,
    });
  } catch {
    /* non-blocking */
  }
}

/** Convenience for authenticated dashboard actions */
export function logScopeActivity(
  scope: Pick<ApiScope, "userId" | "clinicId" | "doctorId">,
  action: string,
  extra?: Omit<LogInput, "userId" | "clinicId" | "doctorId" | "action">,
) {
  return logActivity({
    userId: scope.userId,
    clinicId: scope.clinicId,
    doctorId: scope.doctorId,
    action,
    ...extra,
  });
}
