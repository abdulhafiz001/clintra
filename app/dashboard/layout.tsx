import type { ReactNode } from "react";
import { DashboardLayoutClient } from "@/components/dashboard/DashboardLayoutClient";
import { getRoleRedirectPath } from "@/lib/auth/redirects";
import { getSessionOrRedirect } from "@/lib/auth/scope";
import { navForRole } from "@/lib/dashboard/nav";
import { connectToDatabase } from "@/lib/db/connect";
import { Notification } from "@/models/Notification";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await getSessionOrRedirect();
  const role = session.user.role;
  await connectToDatabase();
  const unreadNotifications = await Notification.countDocuments({
    userId: session.user.id,
    isRead: false,
  });

  const navItems = navForRole(role);
  const homeHref = getRoleRedirectPath(role);

  return (
    <DashboardLayoutClient
      email={session.user.email}
      role={role}
      navItems={navItems}
      homeHref={homeHref}
      unreadNotifications={unreadNotifications}
    >
      {children}
    </DashboardLayoutClient>
  );
}
