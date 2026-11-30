import { sendMail } from "@/lib/email/smtp";
import { formatNaira } from "@/lib/utils";

type ReceiptInput = {
  to: string;
  name: string;
  planName: string;
  amountKobo?: number;
  reference?: string;
  renewal?: boolean;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function sendSubscriptionReceipt(input: ReceiptInput) {
  const heading = input.renewal ? "Your Clintra plan renewed" : "Your Clintra subscription is active";
  const amount = input.amountKobo ? formatNaira(input.amountKobo) : "the subscribed amount";
  const reference = input.reference ? escapeHtml(input.reference) : "available in your billing history";

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;color:#1a2b5f">
      <h2>${heading}</h2>
      <p>Hi ${escapeHtml(input.name)},</p>
      <p>Payment of <strong>${amount}</strong> for <strong>${escapeHtml(input.planName)}</strong> was received successfully.</p>
      <p>Transaction reference: ${reference}</p>
      <p>You can keep this email as a receipt for your records. Your Clintra workspace is active.</p>
      <p>— The Clintra team</p>
    </div>
  `;
  const text = `${heading}\n\nHi ${input.name},\n\nPayment of ${amount} for ${input.planName} was received successfully.\nTransaction reference: ${input.reference ?? "available in your billing history"}\n\nKeep this email as a receipt for your records.\n\n— The Clintra team`;

  await sendMail({
    to: input.to,
    subject: `${heading} — ${input.planName}`,
    html,
    text,
  });
}
