import { render } from "@react-email/render";
import { sendMail } from "@/lib/email/smtp";
import BookingConfirmationEmail from "@/lib/email/templates/BookingConfirmationEmail";

type SendBookingMailInput = {
  to: string;
  patientName: string;
  doctorName: string;
  dateLabel: string;
  timeRange: string;
  isPatient: boolean;
  dashboardUrl?: string;
};

export async function sendBookingConfirmationEmail(input: SendBookingMailInput) {
  const html = await render(
    <BookingConfirmationEmail
      patientName={input.patientName}
      doctorName={input.doctorName}
      dateLabel={input.dateLabel}
      timeRange={input.timeRange}
      isPatient={input.isPatient}
      dashboardUrl={input.dashboardUrl}
    />,
  );

  const text = input.isPatient
    ? `Hi ${input.patientName}, your visit with ${input.doctorName} is scheduled for ${input.dateLabel} (${input.timeRange}).`
    : `New booking from ${input.patientName} for ${input.dateLabel} at ${input.timeRange}.`;

  await sendMail({
    to: input.to,
    subject: input.isPatient ? `Appointment booked with ${input.doctorName}` : `New booking: ${input.patientName}`,
    html,
    text,
  });
}
