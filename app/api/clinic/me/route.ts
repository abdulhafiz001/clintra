import { NextResponse } from "next/server";
import { forbidden, notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { clinicProfilePatchSchema } from "@/lib/validations/profile";
import { Clinic } from "@/models/Clinic";

const profileSelect =
  "name slug email phone type description logo address workingHours socialLinks subscriptionPlan subscriptionStatus trialEndDate notificationPreferences createdAt";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId || scope.role !== "clinic_admin") {
      return forbidden("Only clinic administrators can manage this profile.");
    }

    await connectToDatabase();
    const clinic = await Clinic.findById(scope.clinicId).select(profileSelect).lean();
    if (!clinic) return notFound("Clinic not found.");

    return NextResponse.json({ success: true, data: clinic });
  } catch (error) {
    return serverError(error, "Unable to load clinic profile.");
  }
}

export async function PATCH(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId || scope.role !== "clinic_admin") {
      return forbidden("Only clinic administrators can update this profile.");
    }

    const payload: unknown = await request.json();
    const parsed = clinicProfilePatchSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    await connectToDatabase();

    const $set = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined),
    );

    if (Object.keys($set).length === 0) return validationError("Nothing to update.");

    console.log("[clintra] Updating clinic profile", scope.clinicId);

    const clinic = await Clinic.findByIdAndUpdate(scope.clinicId, { $set }, { new: true })
      .select(profileSelect)
      .lean();

    if (!clinic) return notFound("Clinic not found.");

    return NextResponse.json({ success: true, data: clinic, message: "Profile saved." });
  } catch (error) {
    return serverError(error, "Unable to save clinic profile.");
  }
}
