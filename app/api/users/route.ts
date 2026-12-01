import { NextResponse } from "next/server";
import { parseJson, requireAdmin } from "@/lib/admin-auth";
import { handleApiError } from "@/lib/errors";
import { UserRepository } from "@/repositories/user.repository";
import { userInputSchema } from "@/schemas/admin";

const userRepository = new UserRepository();

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json(await userRepository.listUsers());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const data = await parseJson(request, userInputSchema);
    const created = await userRepository.createUserWithRole(data);

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
