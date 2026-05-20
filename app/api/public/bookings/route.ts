import { NextResponse } from "next/server";
import { logActivity } from "@/lib/activity/logActivity";
import { rateLimit } from "@/lib/api/rate-limit";
import { serverError, validationError } from "@/lib/api/responses";
import { connectToDatabase } from "@/lib/db/connect";
import { sendBookingConfirmationEmail } from "@/lib/email/booking-notify";
import { sendTermiiSms } from "@/lib/integrations/termii";
import { publicBookingSchema } from "@/lib/validations/appointments";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";
import { Notification } from "@/models/Notification";
import { Patient } from "@/models/Patient";

type BookingDoctor = {
  _id: object;
  userId: object;
  clinicId?: object | null;
  firstName: string;
  lastName: string;
  email?: string;
  notificationPreferences?: {
    emailBooking?: boolean;
  };
};

export async function POST(request: Request) {
  try {
    const limited = rateLimit(request, "public-booking", 8, 60_000);

    if (limited) {
      return limited;
    }

    const payload: unknown = await request.json();
    const parsed = publicBookingSchema.safeParse(payload);

    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message);
    }

    await connectToDatabase();

    const data = parsed.data;
    const doctor = await Doctor.findById(data.doctorId)
      .select("_id userId clinicId firstName lastName email notificationPreferences")
      .lean<BookingDoctor>();

    if (!doctor) {
      return validationError("Doctor not found.");
    }

    const clash = await Appointment.findOne({
      doctorId: doctor._id,
      appointmentDate: new Date(data.appointmentDate),
      startTime: data.startTime,
      status: { $nin: ["cancelled", "no_show"] },
    })
      .select("_id")
      .lean();

    if (clash) {
      return validationError("This time slot is no longer available.");
    }

    const patient = await Patient.create({
      clinicId: doctor.clinicId ?? undefined,
      doctorId: doctor.clinicId ? undefined : doctor._id,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      email: data.email || undefined,
      notes: data.notes,
    });

    const appointment = await Appointment.create({
      clinicId: doctor.clinicId ?? undefined,
      doctorId: doctor._id,
      patientId: patient._id,
      patientName: `${data.firstName} ${data.lastName}`,
      patientPhone: data.phone,
      patientEmail: data.email || undefined,
      appointmentDate: new Date(data.appointmentDate),
      startTime: data.startTime,
      endTime: data.endTime,
      reason: data.reason,
      notes: data.notes,
      status: "pending",
    });

    await Notification.create({
      userId: doctor.userId,
      type: "booking_request",
      title: "New booking request",
      message: `${data.firstName} ${data.lastName} requested an appointment with Dr. ${doctor.firstName} ${doctor.lastName}.`,
      link: doctor.clinicId ? "/dashboard/clinic/appointments" : "/dashboard/doctor/appointments",
    });

    const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
    const dateLabel = new Date(data.appointmentDate).toLocaleDateString("en-NG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const timeRange = `${data.startTime} – ${data.endTime}`;
    const appUrlRaw = process.env.NEXT_PUBLIC_APP_URL ?? "";
    const appUrl = appUrlRaw.replace(/\/$/, "");

    await logActivity({
      userId: String(doctor.userId),
      clinicId: doctor.clinicId ? String(doctor.clinicId) : undefined,
      doctorId: String(doctor._id),
      action: "public_booking_created",
      entityType: "appointment",
      entityId: String(appointment._id),
      summary: `${data.firstName} ${data.lastName} requested a booking`,
      metadata: { phone: data.phone },
    });

    await Promise.allSettled([
      sendTermiiSms(
        data.phone,
        `Clintra: Your booking request with ${doctorName} has been received for ${dateLabel} at ${data.startTime}.`,
      ),
      data.email
        ? sendBookingConfirmationEmail({
            to: data.email,
            patientName: `${data.firstName} ${data.lastName}`,
            doctorName,
            dateLabel,
            timeRange,
            isPatient: true,
          })
        : Promise.resolve(),
      doctor.email && (doctor.notificationPreferences?.emailBooking !== false)
        ? sendBookingConfirmationEmail({
            to: doctor.email,
            patientName: `${data.firstName} ${data.lastName}`,
            doctorName,
            dateLabel,
            timeRange,
            isPatient: false,
            dashboardUrl: doctor.clinicId ? `${appUrl}/dashboard/clinic/appointments` : `${appUrl}/dashboard/doctor/appointments`,
          })
        : Promise.resolve(),
    ]);

    return NextResponse.json(
      { success: true, data: { id: appointment._id }, message: "Booking request sent. The care team will confirm shortly." },
      { status: 201 },
    );
  } catch (error) {
    return serverError(error, "Unable to create booking request.");
  }
}
