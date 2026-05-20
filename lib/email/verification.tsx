import { render } from "@react-email/render";
import { sendMail } from "@/lib/email/smtp";
import WelcomeVerifyEmail from "@/lib/email/templates/WelcomeVerifyEmail";

type SendVerificationEmailInput = {
  to: string;
  token: string;
  name?: string;
};

export async function sendVerificationEmail({ to, token, name }: SendVerificationEmailInput) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const verifyUrl = `${appUrl.replace(/\/$/, "")}/verify-email/${token}`;
  const displayName = name?.trim() || "there";

  const html = await render(<WelcomeVerifyEmail name={displayName} verifyUrl={verifyUrl} />);

  await sendMail({
    to,
    subject: "Verify your Clintra account",
    text: `Welcome to Clintra. Verify your account here: ${verifyUrl}. This link expires in 24 hours.`,
    html,
  });
}
