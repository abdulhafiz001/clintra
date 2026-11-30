import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { toPublicClinic, toPublicDoctor } from "@/lib/public/profile-dto";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";

type Params = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, { params }: Params) {
  const { slug } = await params;
  await connectToDatabase();

  const clinic = await Clinic.findOne({ slug, isSuspended: false })
    .select(
      "name slug type description phone logo coverImage gallery address services workingHours socialLinks landingPageSettings isVerified",
    )
    .lean<Record<string, unknown>>();

  if (!clinic) {
    return NextResponse.json({ success: false, error: "Clinic not found.", code: "NOT_FOUND" }, { status: 404 });
  }

  const doctors = await Doctor.find({ clinicId: clinic._id, isActive: true })
    .select(
      "firstName lastName slug specialty subspecialties bio photo phone experience languages consultationFee appointmentDuration services address clinicName landingPageSettings aiPersona.faqs",
    )
    .lean<Record<string, unknown>[]>();

  return NextResponse.json({
    success: true,
    data: {
      clinic: toPublicClinic(clinic),
      doctors: doctors.map(toPublicDoctor),
    },
  });
}
