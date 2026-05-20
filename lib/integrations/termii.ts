export async function sendTermiiSms(to: string, message: string) {
  const apiKey = process.env.TERMII_API_KEY;
  const senderId = process.env.TERMII_SENDER_ID ?? "Clintra";

  if (!apiKey) {
    throw new Error("Termii is not configured");
  }

  const response = await fetch("https://api.ng.termii.com/api/sms/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to,
      from: senderId,
      sms: message,
      type: "plain",
      channel: "generic",
      api_key: apiKey,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to send Termii SMS");
  }

  return response.json() as Promise<unknown>;
}
