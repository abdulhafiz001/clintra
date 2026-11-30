import { DoctorLandingPageEditor } from "@/components/dashboard/DoctorLandingPageEditor";
import { getTenantScope } from "@/lib/auth/scope";
import { BRAND } from "@/lib/constants";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";

export default async function DoctorLandingPageCms() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const doctor = scope.doctorId
    ? await Doctor.findById(scope.doctorId).select("slug landingPageSettings").lean()
    : null;

  const appUrl = BRAND.appUrl.replace(/\/$/, "");
  const slug = doctor?.slug ?? "";
  const settings = (doctor?.landingPageSettings ?? {}) as Record<string, unknown>;

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-primary text-sm font-semibold tracking-wide uppercase">Landing page</p>
        <h1 className="font-display text-3xl font-bold">Public profile</h1>
        <p className="text-muted-foreground mt-1 text-sm">Edit the hero copy visitors see before they book.</p>
      </div>
      <DoctorLandingPageEditor
        initial={JSON.parse(JSON.stringify(settings))}
        publicProfileUrl={slug ? `${appUrl}/doctor/${slug}` : `${appUrl}/register/doctor`}
      />
    </section>
  );
}
