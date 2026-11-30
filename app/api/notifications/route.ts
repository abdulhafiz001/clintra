import { NextResponse } from "next/server";
import { serverError, unauthorized } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { Notification } from "@/models/Notification";

export async function GET(request: Request) {
  try {
    const scope = await getApiScope();

    if (!scope) {
      return unauthorized();
    }

    const filter = new URL(request.url).searchParams.get("filter");
    const query: Record<string, unknown> = { userId: scope.userId };

    if (filter === "unread") {
      query.isRead = false;
    } else if (filter === "read") {
      query.isRead = true;
    }

    const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({ success: true, data: notifications });
  } catch (error) {
    return serverError(error, "Unable to fetch notifications.");
  }
}

export async function POST() {
  try {
    const scope = await getApiScope();

    if (!scope) {
      return unauthorized();
    }

    await Notification.updateMany({ userId: scope.userId, isRead: false }, { isRead: true });
    return NextResponse.json({ success: true, message: "Notifications marked as read." });
  } catch (error) {
    return serverError(error, "Unable to update notifications.");
  }
}
