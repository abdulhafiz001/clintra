import { Settings } from "lucide-react";
import { PlaceholderPage } from "@/components/dashboard/PlaceholderPage";

export default function ClinicSettingsPage() {
  return <PlaceholderPage eyebrow="Settings" title="Clinic settings" description="Profile, booking rules, notification preferences, security, and danger zone settings will be managed here." icon={<Settings className="size-8" />} />;
}
