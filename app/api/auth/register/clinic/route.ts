import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { createUniqueClinicSlug, getTrialDates } from "@/lib/auth/registration";
import { connectToDatabase } from "@/lib/db/connect";
import { sendVerificationEmail } from "@/lib/email/verification";
import { resolvePlanKeyForAudience } from "@/lib/plans";
import { clinicRegistrationSchema } from "@/lib/validations/auth";
import { Clinic } from "@/models/Clinic";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "register-clinic", 5, 15 * 60_000);

    if (limited) {
      return limited;
    }

    const payload: unknown = await request.json();
    const parsed = clinicRegistrationSchema.safeParse(payload);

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
    const email = data.clinicEmail.toLowerCase().trim();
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
      role: "clinic_admin",
      emailVerificationToken: verificationToken,
      emailVerificationExpiry: verificationExpiry,
      isEmailVerified: false,
      isActive: true,
    });

    const slug = await createUniqueClinicSlug(data.clinicName, data.city);

    await Clinic.create({
      userId: user._id,
      name: data.clinicName,
      slug,
      email,
      phone: data.phone,
      address: {
        city: data.city,
        state: data.state,
        lga: data.city,
      },
      type: data.clinicType,
      subscriptionPlan: "trial",
      subscriptionStatus: "trial",
      selectedPlanKey: resolvePlanKeyForAudience(data.planKey, "clinic"),
      trialStartDate: trial.start,
      trialEndDate: trial.end,
      onboardingAnswers: {
        adminFullName: data.adminFullName,
      },
    });

    await sendVerificationEmail({
      to: email,
      token: verificationToken,
      name: data.adminFullName,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          email,
          redirectTo: `/verify-email?email=${encodeURIComponent(email)}`,
        },
        message: "Clinic account created. Please verify your email.",
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error && error.message === "MONGODB_URI is not configured"
        ? "MongoDB is not configured. Add MONGODB_URI to your .env file."
        : error instanceof Error && error.message === "SMTP email is not configured"
          ? "SMTP email is not configured. Check MAIL_HOST, MAIL_USERNAME, and MAIL_PASSWORD."
          : "Unable to create clinic account right now.";

    return NextResponse.json(
      { success: false, error: message, code: "REGISTRATION_FAILED" },
      { status: 500 },
    );
  }
}
