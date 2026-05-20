import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

type Params = {
  params: Promise<{ slug: string }>;
};

type PublicDoctor = {
  clinicId?: object | null;
};

export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params;
  await connectToDatabase();

  const doctor = await Doctor.findOne({ slug, isActive: true }).select("-onboardingAnswers").lean<PublicDoctor>();

  if (!doctor) {
    return NextResponse.json({ success: false, error: "Doctor not found.", code: "NOT_FOUND" }, { status: 404 });
  }

  const clinic = doctor.clinicId ? await Clinic.findById(doctor.clinicId).select("name slug address services").lean() : null;

  return NextResponse.json({ success: true, data: { doctor, clinic } });
}
