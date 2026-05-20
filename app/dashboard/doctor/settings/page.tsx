import { DoctorSettingsForm } from "@/components/dashboard/DoctorSettingsForm";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";
import { BRAND } from "@/lib/constants";

export default async function DoctorSettingsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const doctor = scope.doctorId
    ? await Doctor.findById(scope.doctorId).select("slug notificationPreferences aiPersona").lean()
    : null;

  const appUrl = BRAND.appUrl.replace(/\/$/, "");
  const slug = doctor?.slug ?? "your-slug";
  const embedSnippet = `<iframe src="${appUrl}/embed/chat/${slug}" title="Clintra booking assistant" width="380" height="520" style="border:none;border-radius:12px;box-shadow:0 4px 24px rgba(0,0,0,.12)" />`;

  const prefs = doctor?.notificationPreferences ?? {};
  const persona = (doctor?.aiPersona ?? {}) as {
    tone?: string;
    practiceDescription?: string;
    faqs?: { question: string; answer: string }[];
  };

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Settings</p>
        <h1 className="font-display text-3xl font-bold">Doctor workspace</h1>
        <p className="text-muted-foreground mt-1 text-sm">Notifications, AI tone, and embed code for your assistant.</p>
      </div>
      <DoctorSettingsForm
        initialPrefs={JSON.parse(JSON.stringify(prefs))}
        initialPersona={JSON.parse(JSON.stringify(persona))}
        embedSnippet={embedSnippet}
      />
    </section>
  );
}
