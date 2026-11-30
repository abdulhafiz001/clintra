import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { changePasswordSchema } from "@/lib/validations/profile";
import { User } from "@/models/User";

export async function PATCH(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();

    const payload: unknown = await request.json();
    const parsed = changePasswordSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    await connectToDatabase();
    const user = await User.findById(scope.userId);
    if (!user || !user.password) return forbidden("Account not found.");

    const matches = await bcrypt.compare(parsed.data.currentPassword, user.password);
    if (!matches) return validationError("Your current password is incorrect.");

    user.password = await bcrypt.hash(parsed.data.newPassword, 12);
    await user.save();

    console.log("[clintra] Password updated for user", scope.userId);

    return NextResponse.json({ success: true, message: "Password updated." });
  } catch (error) {
    return serverError(error, "Unable to update password.");
  }
}
