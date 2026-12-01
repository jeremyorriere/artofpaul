import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { ProductRepository } from "@/repositories/product.repository";
import { productInputSchema } from "@/schemas/admin";

const productRepository = new ProductRepository();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = await parseJson(request, productInputSchema);
    const updated = await productRepository.updateProduct(id, data);

    revalidatePath("/boutique");

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    await productRepository.deleteProduct(id);

    revalidatePath("/boutique");

    return NextResponse.json({ id, deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
