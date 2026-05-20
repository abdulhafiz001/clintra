import { NextResponse } from "next/server";
import { serverError, unauthorized, validationError } from "@/lib/api/responses";
import { getApiScope } from "@/lib/auth/api";
import { initializePaystackTransaction } from "@/lib/integrations/paystack";
import { PLANS, type PlanKey } from "@/lib/plans";

export async function POST(request: Request) {
  try {
    const scope = await getApiScope();
    if (!scope) return unauthorized();
    const payload = (await request.json()) as { planKey?: PlanKey };
    const plan = payload.planKey ? PLANS[payload.planKey] : null;
    if (!plan) return validationError("Select a valid plan.");
    const transaction = await initializePaystackTransaction(scope.email ?? "", plan.price);
    return NextResponse.json({ success: true, data: transaction });
  } catch (error) {
    return serverError(error, "Unable to initialize subscription.");
  }
}
