import { Types } from "mongoose";
import { Clinic } from "@/models/Clinic";
import { ServiceItem } from "@/models/ServiceItem";

export async function syncClinicServicesFromOnboarding(clinicId: string) {
  const existing = await ServiceItem.countDocuments({ clinicId });
  if (existing > 0) return 0;

  const clinic = await Clinic.findById(clinicId).select("services").lean<{ services?: string[] }>();
  const labels = clinic?.services?.filter(Boolean) ?? [];
  if (labels.length === 0) return 0;

  console.log("[clintra] Syncing onboarding services → ServiceItem for clinic", clinicId);

  await ServiceItem.insertMany(
    labels.map((name) => ({
      clinicId: new Types.ObjectId(clinicId),
      name,
      duration: 30,
      price: 0,
      description: "",
      isActive: true,
    })),
  );

  return labels.length;
}
