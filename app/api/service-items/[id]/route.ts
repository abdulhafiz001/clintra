import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { forbidden, notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { serviceItemCreateSchema } from "@/lib/validations/dashboard";
import { ServiceItem } from "@/models/ServiceItem";

function scopeMatch(scope: NonNullable<Awaited<ReturnType<typeof getApiScope>>>) {
  if (scope.clinicId) return { clinicId: scope.clinicId };
  if (scope.doctorId) return { doctorId: scope.doctorId };
  return null;
}

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const sm = scopeMatch(scope);
    if (!sm) return forbidden("A clinic or doctor profile is required.");
    const { id } = await ctx.params;
    if (!Types.ObjectId.isValid(id)) return validationError("Invalid id.");
    const payload: unknown = await request.json();
    const parsed = serviceItemCreateSchema.partial().safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);
    const updated = await ServiceItem.findOneAndUpdate({ _id: id, ...sm }, { $set: parsed.data }, { new: true }).lean();
    if (!updated) return notFound("Service not found.");
    return NextResponse.json({ success: true, data: updated, message: "Service updated." });
  } catch (error) {
    return serverError(error, "Unable to update service.");
  }
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const sm = scopeMatch(scope);
    if (!sm) return forbidden("A clinic or doctor profile is required.");
    const { id } = await ctx.params;
    if (!Types.ObjectId.isValid(id)) return validationError("Invalid id.");
    const res = await ServiceItem.deleteOne({ _id: id, ...sm });
    if (res.deletedCount === 0) return notFound("Service not found.");
    return NextResponse.json({ success: true, message: "Service removed." });
  } catch (error) {
    return serverError(error, "Unable to delete service.");
  }
}
