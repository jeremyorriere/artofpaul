import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";

export async function findOrCreateCategoryId(name: string): Promise<string> {
  const existing = await prisma!.category.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (existing) return existing.id;

  const baseSlug = slugify(name) || "categorie";
  const taken = await prisma!.category.findUnique({ where: { slug: baseSlug } });

  const created = await prisma!.category.create({
    data: { name, slug: taken ? `${baseSlug}-${Date.now()}` : baseSlug },
  });

  return created.id;
}
