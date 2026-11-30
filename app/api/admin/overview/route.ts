import { NextResponse } from "next/server";
import { forbidden, serverError, unauthorized } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { ActivityLog } from "@/models/ActivityLog";
import { Appointment } from "@/models/Appointment";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { Patient } from "@/models/Patient";
import { User } from "@/models/User";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (scope.role !== "super_admin") return forbidden("Platform administrator access is required.");

    await connectToDatabase();
    const [users, clinics, doctors, patients, appointments, recentActivity] = await Promise.all([
      User.countDocuments({}),
      Clinic.countDocuments({}),
      Doctor.countDocuments({}),
      Patient.countDocuments({}),
      Appointment.countDocuments({}),
      ActivityLog.find({})
        .sort({ createdAt: -1 })
        .limit(20)
        .select("action entityType summary createdAt")
        .lean(),
    ]);

    return NextResponse.json({
      success: true,
      data: { users, clinics, doctors, patients, appointments, recentActivity },
    });
  } catch (error) {
    return serverError(error, "Unable to load platform overview.");
  }
}
