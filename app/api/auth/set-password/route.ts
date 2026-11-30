import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { connectToDatabase } from "@/lib/db/connect";
import { setPasswordSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "set-password", 10, 15 * 60_000);
    if (limited) return limited;

    const payload: unknown = await request.json();
    const parsed = setPasswordSchema.safeParse(payload);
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
      passwordSetupToken: parsed.data.token,
      passwordSetupExpiry: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "This invitation link is invalid or has expired.", code: "INVALID_TOKEN" },
        { status: 400 },
      );
    }

    user.password = await bcrypt.hash(parsed.data.password, 12);
    user.passwordSetupToken = undefined;
    user.passwordSetupExpiry = undefined;
    user.mustChangePassword = false;
    user.isEmailVerified = true;
    await user.save();

    return NextResponse.json({
      success: true,
      message: "Password set. You can now sign in.",
    });
  } catch (error) {
    const message =
      error instanceof Error && error.message === "MONGODB_URI is not configured"
        ? "MongoDB is not configured. Add MONGODB_URI to your .env file."
        : "Unable to set your password right now.";
    return NextResponse.json({ success: false, error: message, code: "SET_PASSWORD_FAILED" }, { status: 500 });
  }
}
