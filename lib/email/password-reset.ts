import { sendMail } from "@/lib/email/smtp";

export async function sendPasswordResetEmail(to: string, token: string) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
  const resetUrl = `${appUrl.replace(/\/$/, "")}/reset-password/${token}`;

  await sendMail({
    to,
    subject: "Reset your Clintra password",
    text: `Reset your Clintra password here: ${resetUrl}. This link expires in 1 hour.`,
    html: `
      <div style="margin:0;background:#f7f9fc;padding:32px;font-family:Inter,Arial,sans-serif;color:#1A2B5F;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <div style="background:#1A2B5F;padding:24px;color:#ffffff;">
            <h1 style="margin:0;font-size:24px;line-height:32px;">Clintra</h1>
            <p style="margin:4px 0 0;color:#b8e8df;">Care. Connect. Clintra.</p>
          </div>
          <div style="padding:32px;">
            <h2 style="margin:0 0 12px;font-size:24px;line-height:32px;color:#1A2B5F;">Reset your password</h2>
            <p style="margin:0 0 16px;line-height:26px;color:#64748B;">We received a request to reset your password. Click the button below to choose a new password.</p>
            <a href="${resetUrl}" style="display:inline-block;margin:12px 0 20px;background:#00C9A7;color:#1A2B5F;text-decoration:none;font-weight:700;border-radius:8px;padding:12px 18px;">Reset Password</a>
            <p style="margin:0;color:#64748B;line-height:24px;">If you did not request this, you can safely ignore this email. The link expires in 1 hour.</p>
          </div>
        </div>
      </div>
    `,
  });
}
