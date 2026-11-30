import { ClinicProfilePanel } from "@/components/dashboard/ClinicProfilePanel";
import { getTenantScope } from "@/lib/auth/scope";
import { BRAND } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { User } from "@/models/User";

const profileSelect =
  "name slug email phone type description logo address workingHours socialLinks subscriptionPlan subscriptionStatus trialEndDate notificationPreferences createdAt";

export default async function ClinicSettingsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const [clinic, user] = await Promise.all([
    scope.clinicId ? Clinic.findById(scope.clinicId).select(profileSelect).lean() : null,
    User.findById(scope.userId).select("email role isEmailVerified createdAt").lean(),
  ]);

  const appUrl = BRAND.appUrl.replace(/\/$/, "");
  const publicUrl = clinic?.slug ? `${appUrl}/clinic/${clinic.slug}` : `${appUrl}/register/clinic`;

  if (!clinic || !user) {
    return null;
  }

  return (
    <ClinicProfilePanel
      initialClinic={JSON.parse(JSON.stringify(clinic))}
      account={JSON.parse(JSON.stringify(user))}
      publicUrl={publicUrl}
    />
  );
}
