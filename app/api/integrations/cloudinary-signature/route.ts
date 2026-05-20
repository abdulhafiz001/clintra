import { NextResponse } from "next/server";
import { serverError, unauthorized } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { createCloudinarySignature } from "@/lib/integrations/cloudinary";

export async function POST() {
  try {
    const scope = await getApiScope();

    if (!scope) {
      return unauthorized();
    }

    return NextResponse.json({ success: true, data: createCloudinarySignature() });
  } catch (error) {
    const message = error instanceof Error && error.message === "Cloudinary is not configured"
      ? "Cloudinary is not configured. Add Cloudinary env vars before uploading."
      : "Unable to create upload signature.";

    return serverError(error, message);
  }
}
