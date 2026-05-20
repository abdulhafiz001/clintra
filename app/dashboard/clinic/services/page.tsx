import { DoctorServicesManager } from "@/components/dashboard/DoctorServicesManager";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { ServiceItem } from "@/models/ServiceItem";

export default async function ClinicServicesCatalogPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const items = scope.clinicId
    ? await ServiceItem.find({ clinicId: scope.clinicId }).sort({ createdAt: -1 }).lean()
    : [];

  return <DoctorServicesManager initialItems={JSON.parse(JSON.stringify(items)) as never} />;
}
