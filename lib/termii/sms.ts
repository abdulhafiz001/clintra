export async function sendSMS(to: string, message: string) {
  const apiKey = process.env.TERMII_API_KEY;

  if (!apiKey) {
    throw new Error("TERMII_API_KEY is not configured");
  }

  const response = await fetch("https://api.ng.termii.com/api/sms/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to,
      from: "Clintra",
      sms: message,
      type: "plain",
      channel: "generic",
      api_key: apiKey,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to send SMS");
  }
}
