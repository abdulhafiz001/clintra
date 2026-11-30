import { ClinicLandingPageEditor } from "@/components/dashboard/ClinicLandingPageEditor";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";

export default async function ClinicLandingPageCms() {
  const scope = await getTenantScope();
  await connectToDatabase();

  const clinic = scope.clinicId
    ? await Clinic.findById(scope.clinicId)
        .select("name slug description logo coverImage gallery landingPageSettings")
        .lean()
    : null;

  return (
    <ClinicLandingPageEditor
      initial={clinic ? JSON.parse(JSON.stringify(clinic)) : null}
    />
  );
}
