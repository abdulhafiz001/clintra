export function getPaystackConfig() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;

  return {
    isConfigured: Boolean(secretKey && publicKey),
    publicKey,
  };
}

export async function initializePaystackTransaction(email: string, amountKobo: number) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Paystack is not configured");
  }

  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, amount: amountKobo }),
  });

  if (!response.ok) {
    throw new Error("Unable to initialize Paystack transaction");
  }

  return response.json() as Promise<unknown>;
}
