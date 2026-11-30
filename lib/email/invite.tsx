import { render } from "@react-email/render";
import { sendMail } from "@/lib/email/smtp";
import DoctorInviteEmail from "@/lib/email/templates/DoctorInviteEmail";

export async function sendDoctorInviteEmail(input: {
  to: string;
  name: string;
  clinicName: string;
  token: string;
}) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  const setupUrl = `${appUrl}/set-password/${input.token}`;

  const html = await render(
    <DoctorInviteEmail name={input.name} clinicName={input.clinicName} setupUrl={setupUrl} />,
  );

  await sendMail({
    to: input.to,
    subject: `You are invited to join ${input.clinicName} on Clintra`,
    text: `Hi ${input.name}, set your Clintra password here: ${setupUrl}. This link expires in 72 hours.`,
    html,
  });
}
