import { NextResponse } from "next/server";
import { logScopeActivity } from "@/lib/activity/logActivity";
import { parseObjectId } from "@/lib/api/object-id";
import { rateLimit } from "@/lib/api/rate-limit";
import {
  forbidden,
  notFound,
  serverError,
  unauthorized,
  validationError,
} from "@/lib/api/responses";
import { getApiScope, scopeFilter } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { sendAppointmentCancellationEmail } from "@/lib/email/appointment-emails";
import { appointmentStatusPatchSchema } from "@/lib/validations/dashboard";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const limited = rateLimit(request, "appointment-patch", 60, 60_000);
    if (limited) {
      return limited;
    }

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const tenant = scopeFilter(scope);
    if (!tenant) return forbidden("A scoped profile is required.");
    const { id } = await ctx.params;
    const oid = parseObjectId(id);
    if (!oid) return validationError("Invalid appointment id.");

    await connectToDatabase();

    const existing = await Appointment.findOne({ _id: oid, ...tenant }).lean();
    if (!existing) return notFound("Appointment not found.");

    const payload: unknown = await request.json();
    const parsed = appointmentStatusPatchSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    const updated = await Appointment.findOneAndUpdate(
      { _id: oid, ...tenant },
      { $set: parsed.data },
      { new: true },
    ).lean();

    if (!updated) return notFound("Appointment not found.");

    if (
      parsed.data.status === "cancelled" &&
      existing.status !== "cancelled"
    ) {
      const doctor = await Doctor.findById(existing.doctorId)
        .select("firstName lastName email notificationPreferences")
        .lean();

      const prefs = doctor?.notificationPreferences ?? {};
      const emailOn = prefs.emailCancellation !== false;
      const doctorName = doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Your provider";
      const dateLabel = new Date(existing.appointmentDate).toLocaleDateString("en-NG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const timeRange = `${existing.startTime} – ${existing.endTime}`;

      const tasks: Promise<unknown>[] = [];
      if (existing.patientEmail && emailOn) {
        tasks.push(
          sendAppointmentCancellationEmail({
            to: existing.patientEmail,
            recipientName: existing.patientName,
            doctorName,
            dateLabel,
            timeRange,
            isPatient: true,
          }),
        );
      }
      if (doctor?.email && emailOn) {
        tasks.push(
          sendAppointmentCancellationEmail({
            to: doctor.email,
            recipientName: existing.patientName,
            doctorName,
            dateLabel,
            timeRange,
            isPatient: false,
          }),
        );
      }
      await Promise.allSettled(tasks);
    }

    await logScopeActivity(scope, "appointment_updated", {
      entityType: "appointment",
      entityId: id,
      summary: `Appointment: ${existing.patientName} — ${parsed.data.status}`,
      metadata: { from: existing.status, to: parsed.data.status },
    });

    return NextResponse.json({ success: true, data: updated, message: "Appointment updated." });
  } catch (error) {
    return serverError(error, "Unable to update appointment.");
  }
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const limited = rateLimit(_request, "appointment-delete", 30, 60_000);
    if (limited) {
      return limited;
    }

    await connectToDatabase();

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const tenant = scopeFilter(scope);
    if (!tenant) return forbidden("A scoped profile is required.");
    const { id } = await ctx.params;
    const oid = parseObjectId(id);
    if (!oid) return validationError("Invalid appointment id.");

    const existing = await Appointment.findOne({ _id: oid, ...tenant }).lean();
    if (!existing) return notFound("Appointment not found.");

    const res = await Appointment.deleteOne({ _id: oid, ...tenant });
    if (res.deletedCount === 0) return notFound("Appointment not found.");

    await logScopeActivity(scope, "appointment_deleted", {
      entityType: "appointment",
      entityId: id,
      summary: `Deleted appointment for ${existing.patientName}`,
    });

    return NextResponse.json({ success: true, message: "Appointment deleted." });
  } catch (error) {
    return serverError(error, "Unable to delete appointment.");
  }
}
