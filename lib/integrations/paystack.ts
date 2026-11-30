export function getPaystackConfig() {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;

  return {
    isConfigured: Boolean(secretKey && publicKey),
    publicKey,
  };
}

export type PaystackInitOptions = {
  /** Paystack plan code. When set, Paystack derives the amount and opens a subscription. */
  plan?: string;
  callbackUrl?: string;
  customerId?: string;
};

export async function initializePaystackTransaction(
  email: string,
  amountKobo: number,
  metadata?: Record<string, string>,
  options: PaystackInitOptions = {},
) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Paystack is not configured");
  }

  console.log("[paystack] Initializing transaction", {
    email,
    mode: options.plan ? "subscription" : "one_off",
    metadata,
  });

  const body: Record<string, unknown> = { email, metadata };
  if (options.plan) {
    body.plan = options.plan;
  } else {
    body.amount = amountKobo;
  }
  if (options.callbackUrl) body.callback_url = options.callbackUrl;
  if (options.customerId) body.customer = options.customerId;

  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error("Unable to initialize Paystack transaction");
  }

  return response.json() as Promise<unknown>;
}
