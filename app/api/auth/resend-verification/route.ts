import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/api/rate-limit";
import { connectToDatabase } from "@/lib/db/connect";
import { sendVerificationEmail } from "@/lib/email/verification";
import { User } from "@/models/User";

const resendSchema = z.object({
  email: z.email(),
});

export async function POST(request: Request) {
  try {
    const limited = rateLimit(request, "resend-verification", 3, 60_000);

    if (limited) {
      return limited;
    }

    const payload: unknown = await request.json();
    const parsed = resendSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Enter a valid email address.", code: "VALIDATION_ERROR" },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const email = parsed.data.email.toLowerCase().trim();
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "No account exists with this email.", code: "USER_NOT_FOUND" },
        { status: 404 },
      );
    }

    if (user.isEmailVerified) {
      return NextResponse.json(
        { success: false, error: "This email is already verified.", code: "ALREADY_VERIFIED" },
        { status: 409 },
      );
    }

    const verificationToken = randomBytes(32).toString("hex");
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();

    await sendVerificationEmail({
      to: email,
      token: verificationToken,
    });

    return NextResponse.json({
      success: true,
      message: "Verification email sent. Please check your inbox.",
    });
  } catch (error) {
    const message =
      error instanceof Error && error.message === "MONGODB_URI is not configured"
        ? "MongoDB is not configured. Add MONGODB_URI to your .env file."
        : error instanceof Error && error.message === "SMTP email is not configured"
          ? "SMTP email is not configured. Check MAIL_HOST, MAIL_USERNAME, and MAIL_PASSWORD."
          : "Unable to resend verification email right now.";

    return NextResponse.json(
      { success: false, error: message, code: "RESEND_VERIFICATION_FAILED" },
      { status: 500 },
    );
  }
}
