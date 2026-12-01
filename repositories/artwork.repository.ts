import { prisma, withPrismaFallback } from "@/lib/db";
import { artworks, categories } from "@/lib/demo-data";
import { slugify } from "@/lib/utils";
import { findOrCreateCategoryId } from "@/repositories/category.repository";
import type { ArtworkInput } from "@/schemas/admin";
import type { ArtworkCard, CategoryOption } from "@/types/app";

type ArtworkRecord = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  coverImage: string;
  tags: string[];
  featured: boolean;
  createdAt: Date;
  category: { name: string };
};

type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
};

function toCard(record: ArtworkRecord): ArtworkCard {
  return {
    id: record.id,
    title: record.title,
    slug: record.slug,
    imageUrl: record.coverImage,
    category: record.category.name as ArtworkCard["category"],
    tags: record.tags,
    year: record.createdAt.getFullYear(),
    description: record.description ?? undefined,
    featured: record.featured,
  };
}

export class ArtworkRepository {
  async listArtworks(): Promise<ArtworkCard[]> {
    return withPrismaFallback(
      async () => {
        const records = (await prisma!.artwork.findMany({
          include: { category: true },
          orderBy: { createdAt: "desc" },
        })) as ArtworkRecord[];

        return records.map(toCard);
      },
      () => artworks,
    );
  }

  async listCategories(): Promise<CategoryOption[]> {
    return withPrismaFallback(
      async () => {
        const records = (await prisma!.category.findMany({ orderBy: { name: "asc" } })) as CategoryRecord[];
        return records.map((record) => ({
          id: record.id,
          name: record.name,
          slug: record.slug,
        }));
      },
      () => categories,
    );
  }

  async createArtwork(data: ArtworkInput): Promise<ArtworkCard> {
    return withPrismaFallback(
      async () => {
        const categoryId = await findOrCreateCategoryId(data.category);

        const created = (await prisma!.artwork.create({
          data: {
            title: data.title,
            slug: `${slugify(data.title)}-${Date.now()}`,
            description: data.description || null,
            coverImage: data.imageUrl,
            tags: data.tags,
            categoryId,
            featured: data.featured,
          },
          include: { category: true },
        })) as ArtworkRecord;

        return toCard(created);
      },
      () => ({
        id: crypto.randomUUID(),
        title: data.title,
        slug: `${slugify(data.title)}-${Date.now()}`,
        imageUrl: data.imageUrl,
        category: data.category as ArtworkCard["category"],
        tags: data.tags,
        year: new Date().getFullYear(),
        description: data.description || undefined,
        featured: data.featured,
      }),
    );
  }

  async updateArtwork(id: string, data: ArtworkInput): Promise<ArtworkCard> {
    return withPrismaFallback(
      async () => {
        const categoryId = await findOrCreateCategoryId(data.category);

        const updated = (await prisma!.artwork.update({
          where: { id },
          data: {
            title: data.title,
            description: data.description || null,
            coverImage: data.imageUrl,
            tags: data.tags,
            categoryId,
            featured: data.featured,
          },
          include: { category: true },
        })) as ArtworkRecord;

        return toCard(updated);
      },
      () => {
        const current = artworks.find((item) => item.id === id);
        return {
          id,
          title: data.title,
          slug: current?.slug ?? `${slugify(data.title)}-${Date.now()}`,
          imageUrl: data.imageUrl,
          category: data.category as ArtworkCard["category"],
          tags: data.tags,
          year: current?.year ?? new Date().getFullYear(),
          description: data.description || undefined,
          featured: data.featured,
        };
      },
    );
  }

  async deleteArtwork(id: string): Promise<boolean> {
    return withPrismaFallback(
      async () => {
        const deleted = await prisma!.artwork.delete({
          where: { id },
        });
        return !!deleted;
      },
      () => true,
    );
  }
}
