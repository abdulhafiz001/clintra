import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { z } from "zod";
import { forbidden, notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";
import { aiPersonaSchema, availabilitySchema, blockedDateSchema, landingPageSettingsSchema, notificationPreferencesSchema } from "@/lib/validations/doctor-settings";

const patchSchema = z.object({
  notificationPreferences: notificationPreferencesSchema.optional(),
  aiPersona: aiPersonaSchema.optional(),
  availability: z.array(availabilitySchema).min(1).optional(),
  blockedDates: z.array(blockedDateSchema).max(366).optional(),
  landingPageSettings: landingPageSettingsSchema.optional(),
});

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.doctorId) return forbidden("Doctor profile required.");
    await connectToDatabase();
    const doctor = await Doctor.findById(scope.doctorId)
      .select("notificationPreferences aiPersona firstName lastName email availability blockedDates landingPageSettings")
      .lean();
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
    const $set: Record<string, unknown> = {};
    if (parsed.data.notificationPreferences) {
      $set.notificationPreferences = parsed.data.notificationPreferences;
    }
    if (parsed.data.aiPersona) {
      $set.aiPersona = parsed.data.aiPersona;
    }
    if (parsed.data.availability) {
      $set.availability = parsed.data.availability;
    }
    if (parsed.data.blockedDates) {
      $set.blockedDates = parsed.data.blockedDates;
    }
    if (parsed.data.landingPageSettings) {
      $set.landingPageSettings = parsed.data.landingPageSettings;
    }
    if (Object.keys($set).length === 0) return validationError("Nothing to update.");
    const doc = await Doctor.findOneAndUpdate({ _id: new Types.ObjectId(scope.doctorId) }, { $set }, { new: true })
      .select("notificationPreferences aiPersona availability blockedDates landingPageSettings")
      .lean();
    if (!doc) return notFound("Doctor not found.");
    return NextResponse.json({ success: true, data: doc, message: "Settings saved." });
  } catch (error) {
    return serverError(error, "Unable to save settings.");
  }
}
