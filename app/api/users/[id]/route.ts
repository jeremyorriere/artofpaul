import { NextResponse } from "next/server";
import { AppError, handleApiError } from "@/lib/errors";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { UserRepository } from "@/repositories/user.repository";
import { userRoleSchema } from "@/schemas/admin";

const userRepository = new UserRepository();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    const { id } = await params;
    const { role } = await parseJson(request, userRoleSchema);

    if (id === session.user.id && role !== "ADMIN") {
      throw new AppError("Vous ne pouvez pas retirer vos propres droits.", 409, "SELF_DEMOTION");
    }

    await userRepository.setRole(id, role);

    return NextResponse.json({ id, role });
  } catch (error) {
    return handleApiError(error);
  }
}
