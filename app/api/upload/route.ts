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
    return serverError(error, "Unable to create upload signature.");
  }
}
