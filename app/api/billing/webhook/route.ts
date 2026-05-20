import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET;
  const signature = request.headers.get("x-paystack-signature");

  if (secret && !signature) {
    return NextResponse.json({ success: false, error: "Missing webhook signature." }, { status: 401 });
  }

  const event = await request.json();
  return NextResponse.json({ success: true, message: "Webhook received.", data: { event: event?.event ?? "unknown" } });
}
