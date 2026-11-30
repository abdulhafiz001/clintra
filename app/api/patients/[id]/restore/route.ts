import { NextResponse } from "next/server";
import { logScopeActivity } from "@/lib/activity/logActivity";
import { parseObjectId } from "@/lib/api/object-id";
import { rateLimit } from "@/lib/api/rate-limit";
import { forbidden, notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { patientScope } from "@/lib/patients/scope";
import { Patient } from "@/models/Patient";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, ctx: Context) {
  try {
    const limited = await rateLimit(request, "patient-restore", 20, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const ps = patientScope(scope);
    if (!ps) return forbidden("A scoped profile is required.");

    const { id } = await ctx.params;
    const oid = parseObjectId(id);
    if (!oid) return validationError("Invalid patient id.");

    const patient = await Patient.findOneAndUpdate(
      { _id: oid, ...ps, deletedAt: { $ne: null } },
      { $set: { deletedAt: null } },
      { new: true },
    ).lean();
    if (!patient) return notFound("Archived patient not found.");

    await logScopeActivity(scope, "patient_restored", {
      entityType: "patient",
      entityId: id,
      summary: "Patient record restored",
    });
    return NextResponse.json({ success: true, data: patient, message: "Patient restored." });
  } catch (error) {
    return serverError(error, "Unable to restore this patient.");
  }
}
