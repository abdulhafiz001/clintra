import { NextResponse } from "next/server";
import { serverError } from "@/lib/api/responses";
import { connectToDatabase } from "@/lib/db/connect";
import { sendAppointmentReminderEmail } from "@/lib/email/appointment-emails";
import { sendTermiiSms } from "@/lib/integrations/termii";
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

type ReminderAppointment = {
  _id: unknown;
  doctorId: unknown;
  patientName: string;
  patientPhone?: string;
  patientEmail?: string;
  appointmentDate: Date;
  startTime: string;
  endTime: string;
  manageToken?: string;
};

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
      $or: [
        { patientEmail: { $exists: true, $nin: [null, ""] } },
        { patientPhone: { $exists: true, $nin: [null, ""] } },
      ],
    })
      .select("_id doctorId patientName patientPhone patientEmail appointmentDate startTime endTime manageToken")
      .lean<ReminderAppointment[]>();

    let sent = 0;
    const appUrlRaw = process.env.NEXT_PUBLIC_APP_URL ?? "";
    const appUrl = appUrlRaw.replace(/\/$/, "");

    for (const appt of appointments) {
      const doctor = await Doctor.findById(appt.doctorId)
        .select("firstName lastName notificationPreferences")
        .lean<{
          firstName: string;
          lastName: string;
          notificationPreferences?: { emailReminder?: boolean; smsReminder?: boolean };
        }>();
      if (!doctor) continue;

      const prefs = doctor?.notificationPreferences ?? {};
      const wantsEmail = prefs.emailReminder !== false && Boolean(appt.patientEmail);
      const wantsSms = prefs.smsReminder === true && Boolean(appt.patientPhone);
      if (!wantsEmail && !wantsSms) continue;

      // Atomic claim: only one concurrent run may proceed for this appointment.
      const claimed = await Appointment.findOneAndUpdate(
        { _id: appt._id, reminderSent: false, reminderClaimedAt: { $in: [null, undefined] } },
        { $set: { reminderClaimedAt: new Date() } },
        { new: true },
      ).lean();
      if (!claimed) continue;

      const doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
      const dateLabel = new Date(appt.appointmentDate).toLocaleDateString("en-NG", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const timeRange = `${appt.startTime} – ${appt.endTime}`;
      const manageUrl = appt.manageToken && appUrl ? `${appUrl}/booking/manage/${appt.manageToken}` : undefined;
      const tasks: Promise<unknown>[] = [];

      if (wantsEmail && appt.patientEmail) {
        tasks.push(
          sendAppointmentReminderEmail({
            to: appt.patientEmail,
            patientName: appt.patientName,
            doctorName,
            dateLabel,
            timeRange,
            manageUrl,
          }),
        );
      }
      if (wantsSms && appt.patientPhone) {
        tasks.push(
          sendTermiiSms(
            appt.patientPhone,
            `Clintra reminder: ${appt.patientName}, your visit with ${doctorName} is ${dateLabel} at ${appt.startTime}. ${manageUrl ?? ""}`.trim(),
          ),
        );
      }

      try {
        await Promise.all(tasks);
        await Appointment.updateOne({ _id: appt._id }, { $set: { reminderSent: true } });
        sent += 1;
      } catch {
        // Release the claim so a later run retries.
        await Appointment.updateOne({ _id: appt._id }, { $set: { reminderClaimedAt: null } });
      }
    }

    return NextResponse.json({ success: true, processed: appointments.length, remindersSent: sent });
  } catch (error) {
    return serverError(error, "Reminder job failed.");
  }
}
