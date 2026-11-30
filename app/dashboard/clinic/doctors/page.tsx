import { ClinicDoctorsManager } from "@/components/dashboard/ClinicDoctorsManager";
import { getTenantScope } from "@/lib/auth/scope";
import { connectToDatabase } from "@/lib/db/connect";
import { Doctor } from "@/models/Doctor";

type DoctorRow = {
  _id: object;
  firstName: string;
  lastName: string;
  specialty: string;
  email: string;
  phone: string;
  consultationFee?: number;
  isActive?: boolean;
};

export default async function ClinicDoctorsPage() {
  const scope = await getTenantScope();
  await connectToDatabase();
  const doctors = scope.clinicId
    ? await Doctor.find({ clinicId: scope.clinicId }).sort({ createdAt: -1 }).lean<DoctorRow[]>()
    : [];

  return (
    <ClinicDoctorsManager
      initialDoctors={JSON.parse(JSON.stringify(doctors.map((d) => ({ ...d, _id: String(d._id) }))))}
    />
  );
}
