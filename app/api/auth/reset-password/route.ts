import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { connectToDatabase } from "@/lib/db/connect";
import { resetPasswordSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "reset-password", 5, 15 * 60_000);

    if (limited) {
      return limited;
    }

    const payload: unknown = await request.json();
    const parsed = resetPasswordSchema.safeParse(payload);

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

    const user = await User.findOne({
      passwordResetToken: parsed.data.token,
      passwordResetExpiry: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "This reset link is invalid or expired.", code: "INVALID_TOKEN" },
        { status: 400 },
      );
    }

    user.password = await bcrypt.hash(parsed.data.password, 12);
    user.passwordResetToken = undefined;
    user.passwordResetExpiry = undefined;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Password reset successful. You can now log in.",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unable to reset password right now.", code: "RESET_PASSWORD_FAILED" },
      { status: 500 },
    );
  }
}
