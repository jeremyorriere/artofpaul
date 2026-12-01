import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { PricingRepository } from "@/repositories/pricing.repository";
import { pricingRuleInputSchema } from "@/schemas/admin";

const pricingRepository = new PricingRepository();

export async function GET() {
  try {
    return NextResponse.json(await pricingRepository.listRules());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const data = await parseJson(request, pricingRuleInputSchema);
    const created = await pricingRepository.createRule(data);

    revalidatePath("/commande");

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
