import { NextResponse } from "next/server";
import { logScopeActivity } from "@/lib/activity/logActivity";
import { parseObjectId } from "@/lib/api/object-id";
import { rateLimit } from "@/lib/api/rate-limit";
import { forbidden, notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { toPatientDocument } from "@/lib/patients/patient-input";
import { patientScope } from "@/lib/patients/scope";
import { patientUpdateSchema } from "@/lib/validations/dashboard";
import { Patient } from "@/models/Patient";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Context) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const ps = patientScope(scope);
    if (!ps) return forbidden("A scoped profile is required.");

    const { id } = await ctx.params;
    const oid = parseObjectId(id);
    if (!oid) return validationError("Invalid patient id.");

    const patient = await Patient.findOne({ _id: oid, ...ps, deletedAt: null }).lean();
    if (!patient) return notFound("Patient not found.");
    return NextResponse.json({ success: true, data: patient });
  } catch (error) {
    return serverError(error, "Unable to fetch this patient.");
  }
}

export async function PATCH(request: Request, ctx: Context) {
  try {
    const limited = await rateLimit(request, "patient-update", 40, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const ps = patientScope(scope);
    if (!ps) return forbidden("A scoped profile is required.");

    const { id } = await ctx.params;
    const oid = parseObjectId(id);
    if (!oid) return validationError("Invalid patient id.");

    const payload: unknown = await request.json();
    const parsed = patientUpdateSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    const patient = await Patient.findOneAndUpdate(
      { _id: oid, ...ps, deletedAt: null },
      { $set: toPatientDocument(parsed.data) },
      { new: true },
    ).lean();
    if (!patient) return notFound("Patient not found.");

    await logScopeActivity(scope, "patient_updated", {
      entityType: "patient",
      entityId: id,
      summary: "Patient record updated",
    });
    return NextResponse.json({ success: true, data: patient, message: "Patient updated." });
  } catch (error) {
    return serverError(error, "Unable to update this patient.");
  }
}

export async function DELETE(request: Request, ctx: Context) {
  try {
    const limited = await rateLimit(request, "patient-delete", 20, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const ps = patientScope(scope);
    if (!ps) return forbidden("A scoped profile is required.");

    const { id } = await ctx.params;
    const oid = parseObjectId(id);
    if (!oid) return validationError("Invalid patient id.");

    const patient = await Patient.findOneAndUpdate(
      { _id: oid, ...ps, deletedAt: null },
      { $set: { deletedAt: new Date() } },
      { new: true },
    ).lean();
    if (!patient) return notFound("Patient not found.");

    await logScopeActivity(scope, "patient_deleted", {
      entityType: "patient",
      entityId: id,
      summary: "Patient record archived",
    });
    return NextResponse.json({ success: true, message: "Patient archived." });
  } catch (error) {
    return serverError(error, "Unable to archive this patient.");
  }
}
