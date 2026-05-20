import { auth } from "@/auth";
import { getRoleRedirectPath } from "@/lib/auth/redirects";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await auth();
  redirect(getRoleRedirectPath(session?.user?.role));
}
