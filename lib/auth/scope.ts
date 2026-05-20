import { Types } from "mongoose";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

export type TenantScope = {
  userId: string;
  role: string;
  email?: string | null;
  clinicId?: string;
  doctorId?: string;
  ownerId?: string;
};

type LeanClinic = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
};

type LeanDoctor = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  clinicId?: Types.ObjectId | null;
};

export async function getSessionOrRedirect() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return session;
}

export async function getTenantScope(): Promise<TenantScope> {
  const session = await getSessionOrRedirect();
  await connectToDatabase();

  if (session.user.role === "clinic_admin") {
    const clinic = await Clinic.findOne({ userId: session.user.id }).select("_id userId").lean<LeanClinic>();

    return {
      userId: session.user.id,
      role: session.user.role,
      email: session.user.email,
      clinicId: clinic ? String(clinic._id) : undefined,
      ownerId: clinic ? String(clinic.userId) : session.user.id,
    };
  }

  if (session.user.role === "solo_doctor" || session.user.role === "clinic_doctor") {
    const doctor = await Doctor.findOne({ userId: session.user.id }).select("_id userId clinicId").lean<LeanDoctor>();

    return {
      userId: session.user.id,
      role: session.user.role,
      email: session.user.email,
      doctorId: doctor ? String(doctor._id) : undefined,
      clinicId: doctor?.clinicId ? String(doctor.clinicId) : undefined,
      ownerId: doctor ? String(doctor.userId) : session.user.id,
    };
  }

  return {
    userId: session.user.id,
    role: session.user.role,
    email: session.user.email,
    ownerId: session.user.id,
  };
}

export function getTenantFilter(scope: TenantScope) {
  if (scope.clinicId) {
    return { clinicId: scope.clinicId };
  }

  if (scope.doctorId) {
    return { doctorId: scope.doctorId };
  }

  return {};
}
