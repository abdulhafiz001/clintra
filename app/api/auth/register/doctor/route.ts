import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { createUniqueDoctorSlug, getTrialDates } from "@/lib/clinics/slug";
import { connectToDatabase } from "@/lib/db/connect";
import { sendVerificationEmail } from "@/lib/email/verification";
import { resolvePlanKeyForAudience } from "@/lib/plans";
import { doctorRegistrationSchema } from "@/lib/validations/auth";
import { Doctor } from "@/models/Doctor";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "doctor-registration", 5, 60_000);

    if (limited) {
      return limited;
    }

    const payload: unknown = await request.json();
    const parsed = doctorRegistrationSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Please check the form and try again.",
          code: "VALIDATION_ERROR",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const data = parsed.data;
    const email = data.email.toLowerCase().trim();
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists.", code: "EMAIL_EXISTS" },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const verificationToken = randomBytes(32).toString("hex");
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const trial = getTrialDates();

    const user = await User.create({
      email,
      password: hashedPassword,
      role: "solo_doctor",
      emailVerificationToken: verificationToken,
      emailVerificationExpiry: verificationExpiry,
      isEmailVerified: false,
      isActive: true,
    });

    const slug = await createUniqueDoctorSlug(data.firstName, data.lastName, data.specialty);

    await Doctor.create({
      userId: user._id,
      firstName: data.firstName,
      lastName: data.lastName,
      email,
      phone: data.phone,
      slug,
      specialty: data.specialty,
      experience: data.yearsOfExperience,
      isSolo: true,
      address: {
        city: data.city,
        state: data.state,
      },
      subscriptionPlan: "trial",
      subscriptionStatus: "trial",
      selectedPlanKey: resolvePlanKeyForAudience(data.planKey, "solo"),
      trialStartDate: trial.start,
      trialEndDate: trial.end,
    });

    await sendVerificationEmail({
      to: email,
      token: verificationToken,
      name: `Dr. ${data.firstName}`,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          email,
          redirectTo: `/verify-email?email=${encodeURIComponent(email)}`,
        },
        message: "Doctor account created. Please verify your email.",
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error && error.message === "MONGODB_URI is not configured"
        ? "MongoDB is not configured. Add MONGODB_URI to your .env file."
        : error instanceof Error && error.message === "SMTP email is not configured"
          ? "SMTP email is not configured. Check MAIL_HOST, MAIL_USERNAME, and MAIL_PASSWORD."
        : "Unable to create doctor account right now.";

    return NextResponse.json(
      { success: false, error: message, code: "REGISTRATION_FAILED" },
      { status: 500 },
    );
  }
}
