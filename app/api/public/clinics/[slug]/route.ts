import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

type Params = {
  params: Promise<{ slug: string }>;
};

type PublicClinic = {
  _id: object;
};

export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params;
  await connectToDatabase();

  const clinic = await Clinic.findOne({ slug, isSuspended: false }).lean<PublicClinic>();

  if (!clinic) {
    return NextResponse.json({ success: false, error: "Clinic not found.", code: "NOT_FOUND" }, { status: 404 });
  }

  const doctors = await Doctor.find({ clinicId: clinic._id, isActive: true }).select("-onboardingAnswers").lean();

  return NextResponse.json({ success: true, data: { clinic, doctors } });
}
