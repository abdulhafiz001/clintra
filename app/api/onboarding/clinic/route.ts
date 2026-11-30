import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { clinicOnboardingSchema } from "@/lib/validations/dashboard";
import { Clinic } from "@/models/Clinic";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "onboarding-clinic", 10, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();

    if (!scope) {
      return unauthorized();
    }

    if (!scope.clinicId || scope.role !== "clinic_admin") {
      return forbidden("Only clinic administrators can complete clinic onboarding.");
    }

    const payload: unknown = await request.json();
    const parsed = clinicOnboardingSchema.safeParse(payload);

    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message);
    }

    const data = parsed.data;
    const clinic = await Clinic.findByIdAndUpdate(
      scope.clinicId,
      {
        description: data.description,
        services: data.services,
        workingHours: data.workingHours,
        socialLinks: {
          website: data.website,
        },
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
        },
        onboardingAnswers: data,
        isProfileComplete: true,
      },
      { new: true },
    );

    return NextResponse.json({ success: true, data: { id: clinic?._id }, message: "Clinic profile updated." });
  } catch (error) {
    return serverError(error, "Unable to update clinic onboarding.");
  }
}
