import bcrypt from "bcryptjs";
import { prisma, withPrismaFallback } from "@/lib/db";
import { users } from "@/lib/demo-data";
import { AppError } from "@/lib/errors";
import type { UserSummary } from "@/types/app";

const DEMO_PASSWORD = "demo1234";

export class UserRepository {
  async verifyCredentials(email: string, password: string) {
    const demoFallback = () => {
      if (process.env.NODE_ENV === "production") {
        throw new AppError("Base de données indisponible.", 503, "DATABASE_UNAVAILABLE");
      }

      const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase());
      if (!user || password !== DEMO_PASSWORD) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    };

    return withPrismaFallback(
      async () => {
        const user = await prisma!.user.findFirst({
          where: { email: { equals: email, mode: "insensitive" } },
          include: { role: true },
        });

        if (!user?.passwordHash) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role.name as "ADMIN" | "CUSTOMER",
        };
      },
      demoFallback,
    );
  }

  async listUsers(): Promise<UserSummary[]> {
    return withPrismaFallback(
      async () => {
        const records = (await prisma!.user.findMany({
          include: { role: true },
          orderBy: { createdAt: "desc" },
        })) as Array<{ id: string; name: string; email: string; role: { name: string } }>;

        return records.map((record) => ({
          id: record.id,
          name: record.name,
          email: record.email,
          role: record.role.name as UserSummary["role"],
        }));
      },
      () => users,
    );
  }

  async createUserWithRole(input: { name: string; email: string; password: string; role: UserSummary["role"] }) {
    return withPrismaFallback(
      async (): Promise<UserSummary> => {
        const existing = await prisma!.user.findUnique({ where: { email: input.email } });
        if (existing) throw new AppError("Cet email est déjà utilisé.", 409, "EMAIL_TAKEN");

        const role = await prisma!.role.findFirst({ where: { name: input.role } });
        if (!role) throw new AppError("Rôle introuvable. Initialisez la base.", 500, "ROLE_MISSING");

        const created = await prisma!.user.create({
          data: {
            name: input.name,
            email: input.email,
            passwordHash: await bcrypt.hash(input.password, 10),
            roleId: role.id,
          },
        });

        return { id: created.id, name: created.name, email: created.email, role: input.role };
      },
      (): UserSummary => ({ id: crypto.randomUUID(), name: input.name, email: input.email, role: input.role }),
    );
  }

  async setRole(id: string, role: UserSummary["role"]): Promise<boolean> {
    return withPrismaFallback(
      async () => {
        const record = await prisma!.role.findFirst({ where: { name: role } });
        if (!record) throw new AppError("Rôle introuvable.", 500, "ROLE_MISSING");

        if (role !== "ADMIN") {
          const admins = await prisma!.user.count({ where: { role: { name: "ADMIN" } } });
          const target = await prisma!.user.findUnique({ where: { id }, include: { role: true } });
          if (target?.role.name === "ADMIN" && admins <= 1) {
            throw new AppError("Il doit rester au moins un administrateur.", 409, "LAST_ADMIN");
          }
        }

        await prisma!.user.update({ where: { id }, data: { roleId: record.id } });
        return true;
      },
      () => true,
    );
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<boolean> {
    return withPrismaFallback(
      async () => {
        const user = await prisma!.user.findUnique({ where: { id: userId } });
        if (!user?.passwordHash || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
          throw new AppError("Mot de passe actuel incorrect.", 403, "BAD_PASSWORD");
        }

        await prisma!.user.update({
          where: { id: userId },
          data: { passwordHash: await bcrypt.hash(newPassword, 10) },
        });
        return true;
      },
      () => {
        throw new AppError("Le changement de mot de passe nécessite la base de données.", 409, "DEMO_MODE");
      },
    );
  }

  async createUser(input: { name: string; email: string; password: string }) {
    return withPrismaFallback(
      async () => {
        const passwordHash = await bcrypt.hash(input.password, 10);
        const customerRole = await prisma!.role.findFirst({ where: { name: "CUSTOMER" } });
        if (!customerRole) {
          throw new Error("Customer role not found. Seed the database first.");
        }

        return prisma!.user.create({
          data: {
            name: input.name,
            email: input.email,
            passwordHash,
            roleId: customerRole.id,
          },
          include: { role: true },
        });
      },
      () => ({
        id: crypto.randomUUID(),
        name: input.name,
        email: input.email,
        role: "CUSTOMER" as const,
      }),
    );
  }
}

