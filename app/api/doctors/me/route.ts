import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { forbidden, notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import {
  aiPersonaSchema,
  availabilitySchema,
  blockedDateSchema,
  landingPageSettingsSchema,
  notificationPreferencesSchema,
} from "@/lib/validations/doctor-settings";
import { doctorProfilePatchSchema } from "@/lib/validations/profile";
import { Doctor } from "@/models/Doctor";

const patchSchema = doctorProfilePatchSchema.extend({
  availability: z.array(availabilitySchema).min(1).optional(),
  blockedDates: z.array(blockedDateSchema).max(366).optional(),
  landingPageSettings: landingPageSettingsSchema.optional(),
});

const profileSelect =
  "firstName lastName email phone slug specialty bio photo languages consultationFee appointmentDuration experience address qualifications isSolo clinicId subscriptionPlan subscriptionStatus trialEndDate notificationPreferences aiPersona availability blockedDates landingPageSettings createdAt";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.doctorId) return forbidden("Doctor profile required.");
    await connectToDatabase();
    const doctor = await Doctor.findById(scope.doctorId).select(profileSelect).lean();
    if (!doctor) return notFound("Doctor not found.");
    return NextResponse.json({ success: true, data: doctor });
  } catch (error) {
    return serverError(error, "Unable to load profile.");
  }
}

export async function PATCH(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.doctorId) return forbidden("Doctor profile required.");
    const payload: unknown = await request.json();
    const parsed = patchSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);
    await connectToDatabase();

    const $set = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined),
    );

    if (Object.keys($set).length === 0) return validationError("Nothing to update.");

    console.log("[clintra] Updating doctor profile", scope.doctorId);

    const doc = await Doctor.findOneAndUpdate({ _id: new Types.ObjectId(scope.doctorId) }, { $set }, { new: true })
      .select(profileSelect)
      .lean();
    if (!doc) return notFound("Doctor not found.");
    return NextResponse.json({ success: true, data: doc, message: "Profile saved." });
  } catch (error) {
    return serverError(error, "Unable to save profile.");
  }
}
