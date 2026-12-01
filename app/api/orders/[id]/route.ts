import { NextResponse } from "next/server";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { OrderRepository } from "@/repositories/order.repository";
import { orderStatusSchema } from "@/schemas/admin";

const orderRepository = new OrderRepository();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;
    const { status } = await parseJson(request, orderStatusSchema);

    await orderRepository.updateOrderStatus(id, status);

    return NextResponse.json({ id, status });
  } catch (error) {
    return handleApiError(error);
  }
}
