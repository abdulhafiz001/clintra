import { NextResponse } from "next/server";
import { forbidden, notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { doctorUpdateSchema } from "@/lib/validations/dashboard";
import { Doctor } from "@/models/Doctor";
import { User } from "@/models/User";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId || scope.role !== "clinic_admin") {
      return forbidden("Only clinic administrators can update doctors.");
    }

    const { id } = await context.params;
    const payload: unknown = await request.json();
    const parsed = doctorUpdateSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    const doctor = await Doctor.findOne({ _id: id, clinicId: scope.clinicId });
    if (!doctor) return notFound("Doctor not found.");

    Object.assign(doctor, parsed.data);
    await doctor.save();

    return NextResponse.json({ success: true, data: doctor, message: "Doctor updated." });
  } catch (error) {
    return serverError(error, "Unable to update doctor.");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId || scope.role !== "clinic_admin") {
      return forbidden("Only clinic administrators can remove doctors.");
    }

    const { id } = await context.params;
    const doctor = await Doctor.findOne({ _id: id, clinicId: scope.clinicId });
    if (!doctor) return notFound("Doctor not found.");

    doctor.isActive = false;
    await doctor.save();
    await User.findByIdAndUpdate(doctor.userId, { isActive: false });

    return NextResponse.json({ success: true, message: "Doctor removed from your clinic." });
  } catch (error) {
    return serverError(error, "Unable to remove doctor.");
  }
}
