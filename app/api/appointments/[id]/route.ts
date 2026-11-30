import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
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
import { validateAppointmentSlot } from "@/lib/appointments/slot-service";
import { addMinutes, parseCalendarDate } from "@/lib/appointments/slot-time";
import { getApiScope, scopeFilter } from "@/lib/auth/api";
import { connectToDatabase } from "@/lib/db/connect";
import { sendAppointmentCancellationEmail } from "@/lib/email/appointment-emails";
import { sendAppointmentStatusEmail } from "@/lib/email/appointment-status";
import { appointmentStatusPatchSchema } from "@/lib/validations/dashboard";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const limited = await rateLimit(request, "appointment-patch", 60, 60_000);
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

    const changes: Record<string, unknown> = {};
    if (parsed.data.status) changes.status = parsed.data.status;
    if (parsed.data.notes !== undefined) changes.notes = parsed.data.notes;

    const nextDate = parsed.data.appointmentDate ? parseCalendarDate(parsed.data.appointmentDate) : null;
    if (parsed.data.appointmentDate && !nextDate) return validationError("Enter a valid appointment date.");

    const nextStart = parsed.data.startTime ?? existing.startTime;
    let nextEnd = String(existing.endTime);
    const isReschedule = Boolean(parsed.data.appointmentDate || parsed.data.startTime);

    if (isReschedule) {
      // End time is always derived by the server from the doctor's duration, never accepted from the client.
      if (parsed.data.startTime) {
        const doctorRecord = await Doctor.findById(existing.doctorId)
          .select("appointmentDuration")
          .lean<{ appointmentDuration?: number }>();
        nextEnd = addMinutes(parsed.data.startTime, doctorRecord?.appointmentDuration ?? 30) ?? "";
      }
      if (!nextEnd) return validationError("Enter a valid appointment time.");

      const slot = await validateAppointmentSlot({
        doctorId: String(existing.doctorId),
        date: nextDate ?? new Date(existing.appointmentDate),
        startTime: nextStart,
        endTime: nextEnd,
        excludeAppointmentId: id,
      });
      if (!slot.ok) return validationError(slot.error);

      if (nextDate) changes.appointmentDate = nextDate;
      if (parsed.data.startTime) changes.startTime = nextStart;
      changes.endTime = nextEnd;
      changes.reminderSent = false;
      if (!existing.manageToken) changes.manageToken = randomBytes(24).toString("hex");
    }

    const updated = await Appointment.findOneAndUpdate(
      { _id: oid, ...tenant },
      { $set: changes },
      { new: true },
    ).lean();

    if (!updated) return notFound("Appointment not found.");

    const doctor = await Doctor.findById(existing.doctorId)
      .select("firstName lastName email notificationPreferences")
      .lean<{ firstName: string; lastName: string; email?: string; notificationPreferences?: Record<string, boolean> }>();
    const prefs = doctor?.notificationPreferences ?? {};
    const doctorName = doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Your provider";
    const labelFor = (value: Date | string, start: string, end: string) => ({
      dateLabel: new Date(value).toLocaleDateString("en-NG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      timeRange: `${start} – ${end}`,
    });
    const previous = labelFor(existing.appointmentDate, existing.startTime, existing.endTime);
    const current = labelFor(updated.appointmentDate, updated.startTime, updated.endTime);
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
    const manageUrl = updated.manageToken && appUrl ? `${appUrl}/booking/manage/${updated.manageToken}` : undefined;
    const tasks: Promise<unknown>[] = [];

    if (isReschedule && updated.patientEmail) {
      tasks.push(
        sendAppointmentStatusEmail({
          to: updated.patientEmail,
          recipientName: updated.patientName,
          doctorName,
          ...current,
          kind: "rescheduled",
          manageUrl,
        }),
      );
      if (doctor?.email && prefs.emailBooking !== false) {
        tasks.push(
          sendAppointmentStatusEmail({
            to: doctor.email,
            recipientName: updated.patientName,
            doctorName,
            ...current,
            kind: "rescheduled",
          }),
        );
      }
    }

    if (
      parsed.data.status === "confirmed" &&
      existing.status !== "confirmed" &&
      updated.patientEmail
    ) {
      tasks.push(
        sendAppointmentStatusEmail({
          to: updated.patientEmail,
          recipientName: updated.patientName,
          doctorName,
          ...current,
          kind: "confirmed",
          manageUrl,
        }),
      );
    }

    if (parsed.data.status === "cancelled" && existing.status !== "cancelled") {
      const emailOn = prefs.emailCancellation !== false;
      if (existing.patientEmail && emailOn) {
        tasks.push(
          sendAppointmentCancellationEmail({
            to: existing.patientEmail,
            recipientName: existing.patientName,
            doctorName,
            ...previous,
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
            ...previous,
            isPatient: false,
          }),
        );
      }
    }
    await Promise.allSettled(tasks);

    await logScopeActivity(scope, "appointment_updated", {
      entityType: "appointment",
      entityId: id,
      summary: `Appointment: ${existing.patientName} — ${parsed.data.status ?? "rescheduled"}`,
      metadata: {
        from: existing.status,
        to: parsed.data.status ?? existing.status,
        rescheduled: isReschedule,
      },
    });

    return NextResponse.json({ success: true, data: updated, message: "Appointment updated." });
  } catch (error) {
    return serverError(error, "Unable to update appointment.");
  }
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const limited = await rateLimit(_request, "appointment-delete", 30, 60_000);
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
