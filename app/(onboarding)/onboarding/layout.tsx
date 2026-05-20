import type { ReactNode } from "react";
import { getSessionOrRedirect } from "@/lib/auth/scope";

export default async function OnboardingProtectedLayout({ children }: { children: ReactNode }) {
  await getSessionOrRedirect();

  return children;
}
