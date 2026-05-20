import { DoctorServicesManager } from "@/components/dashboard/DoctorServicesManager";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { ServiceItem } from "@/models/ServiceItem";

export default async function DoctorServicesPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const items = scope.doctorId
    ? await ServiceItem.find({ doctorId: scope.doctorId }).sort({ createdAt: -1 }).lean()
    : [];

  return <DoctorServicesManager initialItems={JSON.parse(JSON.stringify(items)) as never} />;
}
