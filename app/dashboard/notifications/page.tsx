import { Bell } from "lucide-react";
import { ResourceList } from "@/components/dashboard/ResourceList";
import { getTenantScope } from "@/lib/auth/scope";
import { Notification } from "@/models/Notification";

type NotificationRow = { _id: object; title: string; message: string; isRead: boolean };

export default async function NotificationsPage() {
  const scope = await getTenantScope();
  const notifications = await Notification.find({ userId: scope.userId }).sort({ createdAt: -1 }).lean<NotificationRow[]>();

  return (
    <ResourceList
      title="Notifications"
      description="All notifications"
      items={notifications}
      emptyIcon={<Bell className="size-8" />}
      emptyTitle="No notifications"
      emptyDescription="System messages, booking alerts, and billing notices will appear here."
      renderItem={(item) => (
        <article key={String(item._id)} className="rounded-xl border border-border bg-white p-5 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy">{item.title}</h2>
          <p className="mt-1 text-sm text-muted">{item.message}</p>
        </article>
      )}
    />
  );
}
