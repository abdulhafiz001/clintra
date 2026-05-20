type PaystackInitializeInput = {
  email: string;
  amount: number;
  callback_url?: string;
  metadata?: Record<string, string>;
};

function getPaystackSecret() {
  const key = process.env.PAYSTACK_SECRET_KEY;

  if (!key) {
    throw new Error("PAYSTACK_SECRET_KEY is not configured");
  }

  return key;
}

export async function initializePaystackTransaction(input: PaystackInitializeInput) {
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getPaystackSecret()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("Unable to initialize Paystack transaction");
  }

  return response.json() as Promise<{ status: boolean; data: { authorization_url: string; reference: string } }>;
}
