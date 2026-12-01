import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { ProductRepository } from "@/repositories/product.repository";
import { productInputSchema } from "@/schemas/admin";

const productRepository = new ProductRepository();

export async function GET() {
  try {
    return NextResponse.json(await productRepository.listProducts());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const data = await parseJson(request, productInputSchema);
    const created = await productRepository.createProduct(data);

    revalidatePath("/boutique");

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
