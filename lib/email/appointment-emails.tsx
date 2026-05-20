import { render } from "@react-email/render";
import { sendMail } from "@/lib/email/smtp";
import AppointmentCancellationEmail from "@/lib/email/templates/AppointmentCancellationEmail";
import AppointmentReminderEmail from "@/lib/email/templates/AppointmentReminderEmail";

export async function sendAppointmentCancellationEmail(input: {
  to: string;
  recipientName: string;
  doctorName: string;
  dateLabel: string;
  timeRange: string;
  isPatient: boolean;
}) {
  const html = await render(
    <AppointmentCancellationEmail
      recipientName={input.recipientName}
      doctorName={input.doctorName}
      dateLabel={input.dateLabel}
      timeRange={input.timeRange}
      isPatient={input.isPatient}
    />,
  );

  const text = input.isPatient
    ? `Hi ${input.recipientName}, your appointment with ${input.doctorName} on ${input.dateLabel} (${input.timeRange}) has been cancelled.`
    : `Cancelled: ${input.recipientName} with ${input.doctorName} on ${input.dateLabel} (${input.timeRange}).`;

  await sendMail({
    to: input.to,
    subject: input.isPatient ? `Appointment cancelled — ${input.doctorName}` : `Clintra: Appointment cancelled`,
    html,
    text,
  });
}

export async function sendAppointmentReminderEmail(input: {
  to: string;
  patientName: string;
  doctorName: string;
  dateLabel: string;
  timeRange: string;
  manageUrl?: string;
}) {
  const html = await render(
    <AppointmentReminderEmail
      patientName={input.patientName}
      doctorName={input.doctorName}
      dateLabel={input.dateLabel}
      timeRange={input.timeRange}
      manageUrl={input.manageUrl}
    />,
  );

  const text = `Reminder: ${input.patientName}, you have a visit with ${input.doctorName} on ${input.dateLabel} (${input.timeRange}).`;

  await sendMail({
    to: input.to,
    subject: `Reminder: visit with ${input.doctorName}`,
    html,
    text,
  });
}
