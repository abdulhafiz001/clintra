import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { createUniqueDoctorSlug } from "@/lib/clinics/slug";
import { doctorCreateSchema } from "@/lib/validations/dashboard";
import { Doctor } from "@/models/Doctor";
import { User } from "@/models/User";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const doctors = await Doctor.find(scope.clinicId ? { clinicId: scope.clinicId } : { userId: scope.userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: doctors });
  } catch (error) {
    return serverError(error, "Unable to fetch doctors.");
  }
}

export async function POST(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId || scope.role !== "clinic_admin") return forbidden("Only clinic administrators can add doctors.");
    const payload: unknown = await request.json();
    const parsed = doctorCreateSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);
    const data = parsed.data;
    const email = data.email.toLowerCase().trim();
    if (await User.findOne({ email })) return validationError("A user with this email already exists.");
    const tempPassword = randomBytes(8).toString("hex");
    const user = await User.create({ email, password: await bcrypt.hash(tempPassword, 12), role: "clinic_doctor", isEmailVerified: true, isActive: true });
    const doctor = await Doctor.create({
      userId: user._id,
      clinicId: scope.clinicId,
      firstName: data.firstName,
      lastName: data.lastName,
      email,
      phone: data.phone,
      slug: await createUniqueDoctorSlug(data.firstName, data.lastName, data.specialty),
      specialty: data.specialty,
      consultationFee: data.consultationFee,
      isSolo: false,
    });
    return NextResponse.json({ success: true, data: { doctor, tempPassword }, message: "Doctor created." }, { status: 201 });
  } catch (error) {
    return serverError(error, "Unable to create doctor.");
  }
}
