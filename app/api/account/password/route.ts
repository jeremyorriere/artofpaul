import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { parseJson } from "@/lib/admin-auth";
import { AppError, handleApiError } from "@/lib/errors";
import { UserRepository } from "@/repositories/user.repository";
import { passwordChangeSchema } from "@/schemas/admin";

const userRepository = new UserRepository();

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) throw new AppError("Connexion requise.", 401, "UNAUTHORIZED");

    const { currentPassword, newPassword } = await parseJson(request, passwordChangeSchema);
    await userRepository.changePassword(session.user.id, currentPassword, newPassword);

    return NextResponse.json({ changed: true });
  } catch (error) {
    return handleApiError(error);
  }
}
