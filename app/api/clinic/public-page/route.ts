import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { clinicPublicPageSchema } from "@/lib/validations/dashboard";
import { Clinic } from "@/models/Clinic";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope?.clinicId || scope.role !== "clinic_admin") {
      return forbidden("Only clinic administrators can manage the public page.");
    }

    const clinic = await Clinic.findById(scope.clinicId)
      .select("name slug description logo coverImage gallery landingPageSettings socialLinks address")
      .lean();

    return NextResponse.json({ success: true, data: clinic });
  } catch (error) {
    return serverError(error, "Unable to load public page settings.");
  }
}

export async function PATCH(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope?.clinicId || scope.role !== "clinic_admin") {
      return forbidden("Only clinic administrators can manage the public page.");
    }

    const payload: unknown = await request.json();
    const parsed = clinicPublicPageSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    const data = parsed.data;
    const landingPageSettings = {
      ...(typeof data.mapEmbedUrl === "string" ? { mapEmbedUrl: data.mapEmbedUrl } : {}),
      ...(typeof data.tagline === "string" ? { tagline: data.tagline } : {}),
    };

    const clinic = await Clinic.findByIdAndUpdate(
      scope.clinicId,
      {
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.logo !== undefined ? { logo: data.logo || undefined } : {}),
        ...(data.coverImage !== undefined ? { coverImage: data.coverImage || undefined } : {}),
        ...(data.gallery !== undefined ? { gallery: data.gallery } : {}),
        landingPageSettings,
      },
      { new: true },
    )
      .select("name slug description logo coverImage gallery landingPageSettings")
      .lean();

    console.log("[clintra] Clinic public page updated", scope.clinicId);

    return NextResponse.json({ success: true, data: clinic, message: "Public page saved." });
  } catch (error) {
    return serverError(error, "Unable to save public page settings.");
  }
}
