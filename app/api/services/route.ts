import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { serviceSchema } from "@/lib/validations/dashboard";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (scope.clinicId) {
      const clinic = await Clinic.findById(scope.clinicId).select("services").lean<{ services?: string[] }>();
      return NextResponse.json({ success: true, data: clinic?.services ?? [] });
    }
    if (scope.doctorId) {
      const doctor = await Doctor.findById(scope.doctorId).select("services").lean<{ services?: string[] }>();
      return NextResponse.json({ success: true, data: doctor?.services ?? [] });
    }
    return forbidden("No service owner found.");
  } catch (error) {
    return serverError(error, "Unable to fetch services.");
  }
}

export async function POST(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const payload: unknown = await request.json();
    const parsed = serviceSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);
    if (scope.clinicId) await Clinic.findByIdAndUpdate(scope.clinicId, { services: parsed.data.services });
    else if (scope.doctorId) await Doctor.findByIdAndUpdate(scope.doctorId, { services: parsed.data.services });
    else return forbidden("No service owner found.");
    return NextResponse.json({ success: true, data: parsed.data.services, message: "Services updated." });
  } catch (error) {
    return serverError(error, "Unable to update services.");
  }
}
