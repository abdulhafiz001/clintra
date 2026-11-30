import { sendMail } from "@/lib/email/smtp";

type StatusEmailInput = {
  to: string;
  recipientName: string;
  doctorName: string;
  dateLabel: string;
  timeRange: string;
  kind: "confirmed" | "rescheduled";
  manageUrl?: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

export async function sendAppointmentStatusEmail(input: StatusEmailInput) {
  const isConfirmed = input.kind === "confirmed";
  const subject = isConfirmed
    ? `Appointment confirmed — ${input.doctorName}`
    : `Appointment rescheduled — ${input.doctorName}`;
  const headline = isConfirmed ? "Your appointment is confirmed" : "Your appointment time changed";
  const body = `${headline}: ${input.dateLabel} at ${input.timeRange} with ${input.doctorName}.`;
  const manageLink = input.manageUrl
    ? `<p><a href="${escapeHtml(input.manageUrl)}">Manage or cancel this booking</a></p>`
    : "";

  await sendMail({
    to: input.to,
    subject,
    text: `Hi ${input.recipientName}, ${body}`,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6"><h2>${escapeHtml(headline)}</h2><p>Hi ${escapeHtml(input.recipientName)},</p><p>${escapeHtml(body)}</p>${manageLink}</div>`,
  });
}
