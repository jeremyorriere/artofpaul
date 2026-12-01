import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { PricingRepository } from "@/repositories/pricing.repository";
import { pricingRuleInputSchema } from "@/schemas/admin";

const pricingRepository = new PricingRepository();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = await parseJson(request, pricingRuleInputSchema);
    const updated = await pricingRepository.updateRule(id, data);

    revalidatePath("/commande");

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await pricingRepository.deleteRule(id);

    revalidatePath("/commande");

    return NextResponse.json({ id, deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
