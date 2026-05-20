import nodemailer from "nodemailer";

type SendMailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

function getSmtpTransport() {
  const host = process.env.MAIL_HOST;
  const port = Number(process.env.MAIL_PORT ?? 587);
  const user = process.env.MAIL_USERNAME;
  const pass = process.env.MAIL_PASSWORD;

  if (!host || !user || !pass) {
    throw new Error("SMTP email is not configured");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
}

export async function sendMail({ to, subject, html, text }: SendMailInput) {
  const fromAddress = process.env.MAIL_FROM_ADDRESS?.replaceAll("\"", "") || process.env.MAIL_USERNAME;
  const fromName = process.env.MAIL_FROM_NAME || process.env.APP_NAME || "Clintra";

  if (!fromAddress) {
    throw new Error("MAIL_FROM_ADDRESS is not configured");
  }

  const transporter = getSmtpTransport();

  await transporter.sendMail({
    from: `"${fromName}" <${fromAddress}>`,
    to,
    subject,
    html,
    text,
  });
}
