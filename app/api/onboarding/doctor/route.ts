import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { forbidden, unauthorized, validationError, serverError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { doctorOnboardingSchema } from "@/lib/validations/dashboard";
import { Doctor } from "@/models/Doctor";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "onboarding-doctor", 10, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();

    if (!scope) {
      return unauthorized();
    }

    if (!scope.doctorId) {
      return forbidden("Only doctor accounts can complete doctor onboarding.");
    }

    const payload: unknown = await request.json();
    const parsed = doctorOnboardingSchema.safeParse(payload);

    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message);
    }

    const data = parsed.data;
    const doctor = await Doctor.findByIdAndUpdate(
      scope.doctorId,
      {
        bio: data.bio,
        consultationFee: data.consultationFee,
        appointmentDuration: data.appointmentDuration,
        languages: data.languages,
        services: data.services,
        clinicName: data.clinicName,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
        },
        availability: data.availability,
        onboardingAnswers: data,
        isProfileComplete: true,
      },
      { new: true },
    );

    return NextResponse.json({ success: true, data: { id: doctor?._id }, message: "Doctor profile updated." });
  } catch (error) {
    return serverError(error, "Unable to update doctor onboarding.");
  }
}
