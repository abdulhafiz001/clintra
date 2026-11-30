import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { connectToDatabase } from "@/lib/db/connect";
import { sendPasswordResetEmail } from "@/lib/email/password-reset";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "forgot-password", 5, 15 * 60_000);

    if (limited) {
      return limited;
    }

    const payload: unknown = await request.json();
    const parsed = forgotPasswordSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Enter a valid email address.", code: "VALIDATION_ERROR" },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const email = parsed.data.email.toLowerCase().trim();
    const user = await User.findOne({ email });

    if (user) {
      const token = randomBytes(32).toString("hex");
      user.passwordResetToken = token;
      user.passwordResetExpiry = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
      await sendPasswordResetEmail(email, token);
    }

    return NextResponse.json({
      success: true,
      message: "If an account exists for this email, a password reset link has been sent.",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to process password reset right now.", code: "FORGOT_PASSWORD_FAILED" },
      { status: 500 },
    );
  }
}
