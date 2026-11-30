import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/api/rate-limit";
import { serverError, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { getScopeEntitlements } from "@/lib/billing/entitlements";
import { sendMail } from "@/lib/email/smtp";
import { sanitizePlainText } from "@/lib/security/sanitize";
import { contactFormSchema } from "@/lib/validations/contact";

export async function POST(request: Request) {
  try {
    const limited = await rateLimit(request, "contact-form", 5, 15 * 60_000);
    if (limited) return limited;

    const payload: unknown = await request.json();
    const parsed = contactFormSchema.safeParse(payload);
    if (!parsed.success) {
      return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
    }

    const name = sanitizePlainText(parsed.data.name, 120);
    const email = sanitizePlainText(parsed.data.email, 320).toLowerCase();
    const message = sanitizePlainText(parsed.data.message, 4000);

    if (name.length < 2 || message.length < 10) {
      return validationError("Please provide a valid name and message.");
    }

    const to = process.env.CONTACT_TO_EMAIL || process.env.MAIL_FROM_ADDRESS?.replaceAll("\"", "");
    if (!to) {
      return validationError("Contact form is not configured.");
    }

    // Priority support never blocks a message; it changes how the support
    // inbox flags it. Anonymous enquiries stay on the standard queue.
    const scope = await getApiScope();
    const entitlements = scope ? await getScopeEntitlements(scope) : null;
    const priority = Boolean(entitlements?.prioritySupport);
    const subject = `${priority ? "[Clintra priority] " : "[Clintra contact] "}${name}`;
    const html = `
      <p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(message).replaceAll("\n", "<br/>")}</p>
    `;
    const text = `From: ${name} <${email}>\n\n${message}`;

    await sendMail({ to, subject, html, text });

    return NextResponse.json({ success: true, message: "Thanks — we'll get back to you shortly." });
  } catch (error) {
    return serverError(error, "Unable to send message. Try email or phone instead.");
  }
}

function escapeHtml(s: string) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
