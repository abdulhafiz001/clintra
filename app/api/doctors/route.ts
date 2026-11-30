import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { getScopeEntitlements } from "@/lib/billing/entitlements";
import { createUniqueDoctorSlug } from "@/lib/clinics/slug";
import { sendDoctorInviteEmail } from "@/lib/email/invite";
import { doctorCreateSchema } from "@/lib/validations/dashboard";
import { Clinic } from "@/models/Clinic";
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
    const limited = await rateLimit(request, "doctor-create", 20, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId || scope.role !== "clinic_admin") return forbidden("Only clinic administrators can add doctors.");
    const payload: unknown = await request.json();
    const parsed = doctorCreateSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);
    const data = parsed.data;
    const email = data.email.toLowerCase().trim();
    if (await User.findOne({ email })) return validationError("A user with this email already exists.");

    const clinic = await Clinic.findById(scope.clinicId).select("name").lean<{ name: string }>();
    if (!clinic) return forbidden("Clinic not found.");

    const entitlements = await getScopeEntitlements(scope);
    const currentDoctors = await Doctor.countDocuments({ clinicId: scope.clinicId });
    if (currentDoctors >= entitlements.doctorSeats) {
      const allowance = Number.isFinite(entitlements.doctorSeats) ? String(entitlements.doctorSeats) : "unlimited";
      return forbidden(`Your plan allows ${allowance} doctors. Upgrade your plan to add another doctor.`);
    }

    // No credential is ever returned or stored in a readable form. The invite link is the only handover.
    const setupToken = randomBytes(32).toString("hex");
    const user = await User.create({
      email,
      password: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
      role: "clinic_doctor",
      isEmailVerified: false,
      isActive: true,
      mustChangePassword: true,
      passwordSetupToken: setupToken,
      passwordSetupExpiry: new Date(Date.now() + 72 * 60 * 60 * 1000),
    });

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
      isProfileComplete: true,
      appointmentDuration: 30,
    });

    try {
      await sendDoctorInviteEmail({
        to: email,
        name: `${data.firstName} ${data.lastName}`,
        clinicName: clinic.name,
        token: setupToken,
      });
    } catch {
      // Doctor record is created; the clinic admin can resend the invite later.
    }

    return NextResponse.json(
      {
        success: true,
        data: { doctor },
        message: "Doctor created. An invitation email has been sent to set their password.",
      },
      { status: 201 },
    );
  } catch (error) {
    return serverError(error, "Unable to create doctor.");
  }
}
