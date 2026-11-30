import { NextResponse } from "next/server";
import { notFound, serverError, unauthorized } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { User } from "@/models/User";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();

    await connectToDatabase();
    const user = await User.findById(scope.userId).select("email role isEmailVerified createdAt").lean();
    if (!user) return notFound("Account not found.");

    return NextResponse.json({
      success: true,
      data: {
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return serverError(error, "Unable to load account.");
  }
}
