import { NotificationsPanel } from "@/components/dashboard/NotificationsPanel";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Notification } from "@/models/Notification";

type NotificationRow = {
  _id: object;
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: Date;
  type?: string;
};

export default async function NotificationsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const notifications = await Notification.find({ userId: scope.userId })
    .sort({ createdAt: -1 })
    .lean<NotificationRow[]>();

  return (
    <NotificationsPanel
      initialItems={JSON.parse(
        JSON.stringify(
          notifications.map((n) => ({
            ...n,
            _id: String(n._id),
            createdAt: n.createdAt ? new Date(n.createdAt).toISOString() : undefined,
          })),
        ),
      )}
    />
  );
}
