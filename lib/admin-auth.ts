import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { AppError } from "@/lib/errors";

export async function requireAdmin() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    throw new AppError("Connexion requise.", 401, "UNAUTHORIZED");
  }

  if (session.user.role !== "ADMIN") {
    throw new AppError("Accès réservé à l’administrateur.", 403, "FORBIDDEN");
  }

  return session;
}

export async function parseJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new AppError("Requête invalide.", 400, "BAD_REQUEST");
  }

  const result = schema.safeParse(body);

  if (!result.success) {
    throw new AppError(result.error.issues[0]?.message ?? "Données invalides.", 422, "VALIDATION_ERROR");
  }

  return result.data;
}
