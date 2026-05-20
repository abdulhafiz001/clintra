import { NextResponse } from "next/server";
import { serverError } from "@/lib/api/responses";
import { connectToDatabase } from "@/lib/db/connect";
import { sendAppointmentReminderEmail } from "@/lib/email/appointment-emails";
import { Appointment } from "@/models/Appointment";
import { Doctor } from "@/models/Doctor";

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

/** Call from your scheduler (e.g. daily) with Authorization: Bearer CRON_SECRET */
export async function GET(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret) {
      return NextResponse.json({ error: "Cron is not configured." }, { status: 503 });
    }
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectToDatabase();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const from = startOfDay(tomorrow);
    const to = endOfDay(tomorrow);

    const appointments = await Appointment.find({
      appointmentDate: { $gte: from, $lte: to },
      reminderSent: false,
      status: { $in: ["pending", "confirmed"] },
      patientEmail: { $exists: true, $nin: [null, ""] },
    })
      .select("_id doctorId patientName patientEmail appointmentDate startTime endTime")
      .lean();

    let sent = 0;
    const appUrlRaw = process.env.NEXT_PUBLIC_APP_URL ?? "";
    const appUrl = appUrlRaw.replace(/\/$/, "");

    for (const appt of appointments) {
      const doctor = await Doctor.findById(appt.doctorId)
        .select("firstName lastName notificationPreferences")
        .lean();

      const prefs = doctor?.notificationPreferences ?? {};
      if (prefs.emailReminder === false) {
        continue;
      }

      if (!doctor || !appt.patientEmail) {
        continue;
      }

      const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
      const dateLabel = new Date(appt.appointmentDate).toLocaleDateString("en-NG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const timeRange = `${appt.startTime} – ${appt.endTime}`;

      try {
        await sendAppointmentReminderEmail({
          to: appt.patientEmail,
          patientName: appt.patientName,
          doctorName,
          dateLabel,
          timeRange,
          manageUrl: appUrl ? `${appUrl}/contact` : undefined,
        });
        await Appointment.updateOne({ _id: appt._id }, { $set: { reminderSent: true } });
        sent += 1;
      } catch {
        /* skip; retry next run */
      }
    }

    return NextResponse.json({ success: true, processed: appointments.length, remindersSent: sent });
  } catch (error) {
    return serverError(error, "Reminder job failed.");
  }
}
