import { NextResponse } from "next/server";
import { parseObjectId } from "@/lib/api/object-id";
import { notFound, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { Notification } from "@/models/Notification";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const scope = await getApiScope();

    if (!scope) {
      return unauthorized();
    }

    const { id } = await params;
    const objectId = parseObjectId(id);
    if (!objectId) {
      return validationError("Invalid notification id.");
    }

    const body: unknown = await request.json().catch(() => null);
    const isRead =
      body && typeof body === "object" && "isRead" in body && typeof body.isRead === "boolean"
        ? body.isRead
        : null;
    if (isRead === null) {
      return validationError("Provide an isRead value.");
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: objectId, userId: scope.userId },
      { isRead },
      { new: true },
    ).lean();

    if (!notification) {
      return notFound("Notification not found.");
    }

    return NextResponse.json({ success: true, data: notification });
  } catch (error) {
    return serverError(error, "Unable to update notification.");
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const scope = await getApiScope();

    if (!scope) {
      return unauthorized();
    }

    const { id } = await params;
    const objectId = parseObjectId(id);
    if (!objectId) {
      return validationError("Invalid notification id.");
    }

    const notification = await Notification.findOneAndDelete({ _id: objectId, userId: scope.userId }).lean();
    if (!notification) {
      return notFound("Notification not found.");
    }

    return NextResponse.json({ success: true, message: "Notification deleted." });
  } catch (error) {
    return serverError(error, "Unable to delete notification.");
  }
}
