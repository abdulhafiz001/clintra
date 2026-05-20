import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

export type ApiScope = {
  userId: string;
  role: string;
  email?: string | null;
  clinicId?: string;
  doctorId?: string;
};

type ScopeOwner = {
  _id: object;
  clinicId?: object | null;
};

export async function getApiScope(): Promise<ApiScope | null> {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  await connectToDatabase();

  if (session.user.role === "clinic_admin") {
    const clinic = await Clinic.findOne({ userId: session.user.id }).select("_id").lean<ScopeOwner>();

    return {
      userId: session.user.id,
      role: session.user.role,
      email: session.user.email,
      clinicId: clinic ? String(clinic._id) : undefined,
    };
  }

  if (session.user.role === "solo_doctor" || session.user.role === "clinic_doctor") {
    const doctor = await Doctor.findOne({ userId: session.user.id }).select("_id clinicId").lean<ScopeOwner>();

    return {
      userId: session.user.id,
      role: session.user.role,
      email: session.user.email,
      doctorId: doctor ? String(doctor._id) : undefined,
      clinicId: doctor?.clinicId ? String(doctor.clinicId) : undefined,
    };
  }

  return {
    userId: session.user.id,
    role: session.user.role,
    email: session.user.email,
  };
}

export function scopeFilter(scope: ApiScope): Record<string, string> | null {
  if (scope.clinicId) {
    return { clinicId: scope.clinicId };
  }

  if (scope.doctorId) {
    return { doctorId: scope.doctorId };
  }

  return null;
}
