import { DoctorProfilePanel } from "@/components/dashboard/DoctorProfilePanel";
import { getTenantScope } from "@/lib/auth/scope";
import { BRAND } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";
import { User } from "@/models/User";

const profileSelect =
  "firstName lastName email phone slug specialty bio photo languages consultationFee appointmentDuration experience address isSolo subscriptionPlan subscriptionStatus trialEndDate notificationPreferences aiPersona createdAt";

export default async function DoctorSettingsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const [doctor, user] = await Promise.all([
    scope.doctorId ? Doctor.findById(scope.doctorId).select(profileSelect).lean() : null,
    User.findById(scope.userId).select("email role isEmailVerified createdAt").lean(),
  ]);

  const appUrl = BRAND.appUrl.replace(/\/$/, "");
  const slug = doctor?.slug ?? "your-slug";
  const publicUrl = `${appUrl}/doctor/${slug}`;
  const embedSnippet = `<iframe src="${appUrl}/embed/chat/${slug}" title="Clintra booking assistant" width="380" height="520" style="border:none;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,.12)" />`;

  if (!doctor || !user) {
    return null;
  }

  return (
    <DoctorProfilePanel
      initialDoctor={JSON.parse(JSON.stringify(doctor))}
      account={JSON.parse(JSON.stringify(user))}
      publicUrl={publicUrl}
      embedSnippet={embedSnippet}
    />
  );
}
