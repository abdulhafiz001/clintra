import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { serverError, validationError } from "@/lib/api/responses";
import { validateAppointmentSlot } from "@/lib/appointments/slot-service";
import { addMinutes, parseCalendarDate } from "@/lib/appointments/slot-time";
import { connectToDatabase } from "@/lib/db/connect";
import { z } from "zod";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";

type Context = { params: Promise<{ token: string }> };

const time = z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM time");

const manageSchema = z
  .object({
    action: z.enum(["cancel", "reschedule"]),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date in YYYY-MM-DD format.").optional(),
    startTime: time.optional(),
  })
  .refine(
    (value) => value.action === "cancel" || (Boolean(value.appointmentDate) && Boolean(value.startTime)),
    "Choose a date and time.",
  );

function safeAppointment(appointment: Record<string, unknown>, doctor: { firstName: string; lastName: string } | null) {
  return {
    id: String(appointment._id),
    patientName: appointment.patientName,
    patientEmail: appointment.patientEmail ?? "",
    patientPhone: appointment.patientPhone,
    appointmentDate: new Date(appointment.appointmentDate as Date).toISOString(),
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    status: appointment.status,
    reason: appointment.reason ?? "",
    doctorName: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : "Your provider",
  };
}

export async function GET(_request: Request, ctx: Context) {
  try {
    await connectToDatabase();
    const { token } = await ctx.params;
    const appointment = await Appointment.findOne({ manageToken: token })
      .select("doctorId patientName patientEmail patientPhone appointmentDate startTime endTime status reason")
      .lean<Record<string, unknown>>();
    if (!appointment) {
      return NextResponse.json({ success: false, error: "This booking link is invalid." }, { status: 404 });
    }
    const doctor = await Doctor.findById(appointment.doctorId)
      .select("firstName lastName")
      .lean<{ firstName: string; lastName: string } | null>();
    return NextResponse.json({ success: true, data: safeAppointment(appointment, doctor) });
  } catch (error) {
    return serverError(error, "Unable to load this booking.");
  }
}

export async function PATCH(request: Request, ctx: Context) {
  try {
    const limited = await rateLimit(request, "booking-manage", 20, 60_000);
    if (limited) return limited;

    await connectToDatabase();
    const { token } = await ctx.params;
    const appointment = await Appointment.findOne({ manageToken: token }).lean<Record<string, unknown>>();
    if (!appointment) {
      return NextResponse.json({ success: false, error: "This booking link is invalid." }, { status: 404 });
    }
    if (appointment.status === "cancelled" || appointment.status === "completed") {
      return validationError("This booking can no longer be changed.");
    }

    const payload: unknown = await request.json();
    const parsed = manageSchema.safeParse(payload);
    if (!parsed.success) return validationError(parsed.error.issues[0]?.message);

    if (parsed.data.action === "cancel") {
      await Appointment.updateOne({ _id: appointment._id }, { $set: { status: "cancelled" } });
      return NextResponse.json({ success: true, message: "Your appointment has been cancelled." });
    }

    const date = parseCalendarDate(parsed.data.appointmentDate ?? "");
    if (!date) return validationError("Enter a valid appointment date.");
    const doctorRecord = await Doctor.findById(appointment.doctorId)
      .select("appointmentDuration")
      .lean<{ appointmentDuration?: number }>();
    if (!doctorRecord) return validationError("Doctor not found.");
    const endTime = addMinutes(parsed.data.startTime ?? "", doctorRecord.appointmentDuration ?? 30);
    if (!endTime) return validationError("Enter a valid appointment time.");

    const slot = await validateAppointmentSlot({
      doctorId: String(appointment.doctorId),
      date,
      startTime: parsed.data.startTime ?? "",
      endTime,
      excludeAppointmentId: String(appointment._id),
    });
    if (!slot.ok) return validationError(slot.error);

    await Appointment.updateOne(
      { _id: appointment._id },
      { $set: { appointmentDate: date, startTime: parsed.data.startTime, endTime, reminderSent: false } },
    );
    return NextResponse.json({ success: true, message: "Your appointment has been rescheduled." });
  } catch (error) {
    return serverError(error, "Unable to update this booking.");
  }
}
