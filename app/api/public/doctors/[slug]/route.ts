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

  const doctor = await Doctor.findOne({ slug, isActive: true })
    .select(
      "firstName lastName slug specialty subspecialties bio photo phone experience languages consultationFee appointmentDuration services address clinicName landingPageSettings aiPersona.faqs clinicId",
    )
    .lean<Record<string, unknown>>();

  if (!doctor) {
    return NextResponse.json({ success: false, error: "Doctor not found.", code: "NOT_FOUND" }, { status: 404 });
  }

  const clinic = doctor.clinicId
    ? await Clinic.findById(doctor.clinicId)
        .select("name slug address services")
        .lean<Record<string, unknown>>()
    : null;

  return NextResponse.json({
    success: true,
    data: {
      doctor: toPublicDoctor(doctor),
      clinic: clinic ? toPublicClinic(clinic) : null,
    },
  });
}
