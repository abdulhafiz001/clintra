import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { logActivity } from "@/lib/activity/logActivity";
import { validateAppointmentSlot } from "@/lib/appointments/slot-service";
import { addMinutes, parseCalendarDate } from "@/lib/appointments/slot-time";
import { rateLimit } from "@/lib/api/rate-limit";
import { serverError, validationError } from "@/lib/api/responses";
import { connectToDatabase } from "@/lib/db/connect";
import { sendBookingConfirmationEmail } from "@/lib/email/booking-notify";
import { sendTermiiSms } from "@/lib/integrations/termii";
import { publicBookingSchema } from "@/lib/validations/appointments";
import { Appointment } from "@/models/Appointment";
import { Clinic } from "@/models/Clinic";
import { Doctor } from "@/models/Doctor";
import { Notification } from "@/models/Notification";
import { Patient } from "@/models/Patient";

type BookingNotificationPreferences = {
  emailBooking?: boolean;
  smsBooking?: boolean;
};

type BookingDoctor = {
  _id: unknown;
  userId: unknown;
  clinicId?: unknown | null;
  firstName: string;
  lastName: string;
  email?: string;
  appointmentDuration?: number;
  notificationPreferences?: BookingNotificationPreferences;
};

type BookingClinic = {
  userId: unknown;
  email?: string;
  notificationPreferences?: BookingNotificationPreferences;
};

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "public-booking", 8, 60_000);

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
    const date = parseCalendarDate(data.appointmentDate);
    if (!date) {
      return validationError("Enter a valid appointment date.");
    }

    const durationRecord = await Doctor.findById(data.doctorId)
      .select("appointmentDuration")
      .lean<{ appointmentDuration?: number }>();
    if (!durationRecord) {
      return validationError("Doctor not found.");
    }

    const endTime = addMinutes(data.startTime, durationRecord.appointmentDuration ?? 30);
    if (!endTime) {
      return validationError("Enter a valid appointment time.");
    }

    const validated = await validateAppointmentSlot({
      doctorId: data.doctorId,
      date,
      startTime: data.startTime,
      endTime,
      requireAvailability: true,
    });

    if (!validated.ok) {
      return validationError(validated.error);
    }

    const doctor = validated.doctor as BookingDoctor;

    const clinic = doctor.clinicId
      ? await Clinic.findById(doctor.clinicId)
          .select("userId email notificationPreferences")
          .lean<BookingClinic>()
      : null;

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
      appointmentDate: date,
      startTime: data.startTime,
      endTime,
      reason: data.reason,
      notes: data.notes,
      status: "pending",
      manageToken: randomBytes(24).toString("hex"),
    });

    const notifications: Array<{ userId: unknown; message: string; link: string }> = [
      {
        userId: doctor.userId,
        message: `${data.firstName} ${data.lastName} requested an appointment with Dr. ${doctor.firstName} ${doctor.lastName}.`,
        link: doctor.clinicId ? "/dashboard/clinic/appointments" : "/dashboard/doctor/appointments",
      },
    ];
    if (clinic?.userId && String(clinic.userId) !== String(doctor.userId)) {
      notifications.push({
        userId: clinic.userId,
        message: `${data.firstName} ${data.lastName} requested an appointment with Dr. ${doctor.firstName} ${doctor.lastName}.`,
        link: "/dashboard/clinic/appointments",
      });
    }
    await Notification.insertMany(
      notifications.map((item) => ({
        userId: item.userId,
        type: "booking_request",
        title: "New booking request",
        message: item.message,
        link: item.link,
      })),
    );

    const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
    const dateLabel = date.toLocaleDateString("en-NG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const timeRange = `${data.startTime} – ${endTime}`;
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
      metadata: { appointmentDate: data.appointmentDate },
    });

    const tasks: Promise<unknown>[] = [];
    if (doctor.notificationPreferences?.smsBooking === true) {
      tasks.push(
        sendTermiiSms(
          data.phone,
          `Clintra: Your booking request with ${doctorName} has been received for ${dateLabel} at ${data.startTime}.`,
        ),
      );
    }
    if (data.email) {
      tasks.push(
        sendBookingConfirmationEmail({
          to: data.email,
          patientName: `${data.firstName} ${data.lastName}`,
          doctorName,
          dateLabel,
          timeRange,
          isPatient: true,
        }),
      );
    }
    if (doctor.email && doctor.notificationPreferences?.emailBooking !== false) {
      tasks.push(
        sendBookingConfirmationEmail({
          to: doctor.email,
          patientName: `${data.firstName} ${data.lastName}`,
          doctorName,
          dateLabel,
          timeRange,
          isPatient: false,
          dashboardUrl: doctor.clinicId ? `${appUrl}/dashboard/clinic/appointments` : `${appUrl}/dashboard/doctor/appointments`,
        }),
      );
    }
    if (clinic?.email && clinic.notificationPreferences?.emailBooking !== false) {
      tasks.push(
        sendBookingConfirmationEmail({
          to: clinic.email,
          patientName: `${data.firstName} ${data.lastName}`,
          doctorName,
          dateLabel,
          timeRange,
          isPatient: false,
          dashboardUrl: `${appUrl}/dashboard/clinic/appointments`,
        }),
      );
    }
    await Promise.allSettled(tasks);

    return NextResponse.json(
      { success: true, data: { id: appointment._id }, message: "Booking request sent. The care team will confirm shortly." },
      { status: 201 },
    );
  } catch (error) {
    return serverError(error, "Unable to create booking request.");
  }
}
