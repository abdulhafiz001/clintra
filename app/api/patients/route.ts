import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { logScopeActivity } from "@/lib/activity/logActivity";
import { getApiScope } from "@/lib/auth/api";
import { patientScope } from "@/lib/patients/scope";
import { toPatientDocument } from "@/lib/patients/patient-input";
import { patientSchema } from "@/lib/validations/dashboard";
import { Patient } from "@/models/Patient";

export async function GET(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const ps = patientScope(scope);
    if (!ps) return forbidden("A scoped profile is required to list patients.");
    const includeArchived = new URL(request.url).searchParams.get("includeArchived") === "true";
    const patients = await Patient.find(includeArchived ? ps : { ...ps, deletedAt: null })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ success: true, data: patients });
  } catch (error) {
    return serverError(error, "Unable to fetch patients.");
  }
}

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "patient-create", 30, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId && !scope.doctorId) return forbidden("A clinic or doctor profile is required.");
    const payload: unknown = await request.json();
    const parsed = patientSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    const patient = await Patient.create({
      ...toPatientDocument(parsed.data),
      clinicId: scope.clinicId,
      doctorId: scope.doctorId,
    });
    await logScopeActivity(scope, "patient_created", {
      entityType: "patient",
      entityId: String(patient._id),
      summary: `${parsed.data.firstName} ${parsed.data.lastName} added`,
    });
    return NextResponse.json({ success: true, data: patient, message: "Patient created." }, { status: 201 });
  } catch (error) {
    return serverError(error, "Unable to create patient.");
  }
}
