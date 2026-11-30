import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { syncClinicServicesFromOnboarding } from "@/lib/services/sync-onboarding-services";
import { serviceItemCreateSchema } from "@/lib/validations/dashboard";
import { ServiceItem } from "@/models/ServiceItem";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (scope.clinicId) {
      await syncClinicServicesFromOnboarding(scope.clinicId);
      const list = await ServiceItem.find({ clinicId: scope.clinicId }).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ success: true, data: list });
    }
    if (scope.doctorId) {
      const list = await ServiceItem.find({ doctorId: scope.doctorId }).sort({ createdAt: -1 }).lean();
      return NextResponse.json({ success: true, data: list });
    }
    return forbidden("A clinic or doctor profile is required.");
  } catch (error) {
    return serverError(error, "Unable to fetch services.");
  }
}

export async function POST(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId && !scope.doctorId) return forbidden("A clinic or doctor profile is required.");
    const payload: unknown = await request.json();
    const parsed = serviceItemCreateSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);
    const doc = await ServiceItem.create({
      ...parsed.data,
      clinicId: scope.clinicId,
      doctorId: scope.doctorId,
    });
    return NextResponse.json({ success: true, data: doc, message: "Service created." }, { status: 201 });
  } catch (error) {
    return serverError(error, "Unable to create service.");
  }
}
