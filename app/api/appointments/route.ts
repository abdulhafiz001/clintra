import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { forbidden, serverError, unauthorized, validationError } from "@/lib/api/responses";
import { logScopeActivity } from "@/lib/activity/logActivity";
import { validateAppointmentSlot } from "@/lib/appointments/slot-service";
import { addMinutes, parseCalendarDate } from "@/lib/appointments/slot-time";
import { getApiScope, scopeFilter } from "@/lib/auth/api";
import { appointmentSchema } from "@/lib/validations/dashboard";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";

export async function GET() {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const filter = scopeFilter(scope);
    if (!filter) return forbidden("A scoped profile is required to list appointments.");
    const appointments = await Appointment.find(filter).sort({ appointmentDate: 1, startTime: 1 }).lean();
    return NextResponse.json({ success: true, data: appointments });
  } catch (error) {
    return serverError(error, "Unable to fetch appointments.");
  }
}

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "appointment-create", 40, 60_000);
    if (limited) return limited;

    const scope = await getApiScope();
    if (!scope) return unauthorized();
    if (!scope.clinicId && !scope.doctorId) return forbidden("A clinic or doctor profile is required.");
    const payload: unknown = await request.json();
    const parsed = appointmentSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);
    const { repeatWeeks, ...fields } = parsed.data;
    const doctorId = fields.doctorId || scope.doctorId;
    if (!doctorId) {
      return forbidden("A doctor must be selected.");
    }
    if (scope.role === "clinic_admin" && scope.clinicId) {
      const doc = await Doctor.findById(doctorId).select("clinicId").lean<{ clinicId?: unknown }>();
      if (!doc || String(doc.clinicId ?? "") !== scope.clinicId) {
        return forbidden("That doctor is not in your clinic.");
      }
    }

    const baseDate = parseCalendarDate(parsed.data.appointmentDate);
    if (!baseDate) return validationError("Enter a valid appointment date.");

    const doctorRecord = await Doctor.findById(doctorId).select("appointmentDuration").lean<{ appointmentDuration?: number }>();
    if (!doctorRecord) return validationError("Doctor not found.");

    const endTime = addMinutes(fields.startTime, doctorRecord.appointmentDuration ?? 30);
    if (!endTime) return validationError("Enter a valid appointment time.");

    const baseSlot = await validateAppointmentSlot({
      doctorId,
      date: baseDate,
      startTime: fields.startTime,
      endTime,
    });
    if (!baseSlot.ok) return validationError(baseSlot.error);

    const createPayload = {
      patientId: fields.patientId || undefined,
      patientName: fields.patientName,
      patientPhone: fields.patientPhone,
      patientEmail: fields.patientEmail || undefined,
      appointmentDate: baseDate,
      startTime: fields.startTime,
      endTime,
      reason: fields.reason,
      status: fields.status,
      clinicId: scope.clinicId,
      doctorId,
    };

    const first = await Appointment.create(createPayload);

    for (let w = 1; w <= repeatWeeks; w++) {
      const nextDate = new Date(baseDate.getTime() + 7 * w * 24 * 60 * 60 * 1000);
      const nextSlot = await validateAppointmentSlot({
        doctorId,
        date: nextDate,
        startTime: fields.startTime,
        endTime,
      });
      if (!nextSlot.ok) break;
      await Appointment.create({
        ...createPayload,
        appointmentDate: nextDate,
        patientId: first.patientId,
      });
    }

    await logScopeActivity(scope, "appointment_created", {
      entityType: "appointment",
      entityId: String(first._id),
      summary: `${fields.patientName} scheduled`,
      metadata: repeatWeeks > 0 ? { repeatWeeks } : undefined,
    });

    const message =
      repeatWeeks > 0
        ? `Created appointment and up to ${repeatWeeks} weekly follow-ups where slots were free.`
        : "Appointment created.";

    return NextResponse.json({ success: true, data: first, message }, { status: 201 });
  } catch (error) {
    return serverError(error, "Unable to create appointment.");
  }
}
