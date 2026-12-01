import { prisma, withPrismaFallback } from "@/lib/db";
import { products } from "@/lib/demo-data";
import { findOrCreateCategoryId } from "@/repositories/category.repository";
import { slugify } from "@/lib/utils";
import type { ProductInput } from "@/schemas/admin";
import type { ProductCard } from "@/types/app";

type ProductRecord = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  price: number | string;
  support: string;
  active: boolean;
  category: { name: string };
};

function toCard(record: ProductRecord): ProductCard {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    description: record.description,
    imageUrl: record.imageUrl,
    price: Number(record.price),
    category: record.category.name,
    support: record.support as ProductCard["support"],
    inStock: record.active,
  };
}

export class ProductRepository {
  async listProducts(): Promise<ProductCard[]> {
    return withPrismaFallback(
      async () => {
        const records = (await prisma!.product.findMany({
          include: { category: true },
          orderBy: { createdAt: "desc" },
        })) as ProductRecord[];

        return records.map(toCard);
      },
      () => products,
    );
  }

  async createProduct(data: ProductInput): Promise<ProductCard> {
    return withPrismaFallback(
      async () => {
        const categoryId = await findOrCreateCategoryId(data.category);

        const created = (await prisma!.product.create({
          data: {
            name: data.name,
            slug: `${slugify(data.name)}-${Date.now()}`,
            description: data.description,
            imageUrl: data.imageUrl,
            price: data.price,
            support: data.support,
            active: data.active,
            categoryId,
          },
          include: { category: true },
        })) as ProductRecord;

        return toCard(created);
      },
      () => ({
        id: crypto.randomUUID(),
        name: data.name,
        slug: `${slugify(data.name)}-${Date.now()}`,
        description: data.description,
        imageUrl: data.imageUrl,
        price: data.price,
        category: data.category,
        support: data.support,
        inStock: data.active,
      }),
    );
  }

  async updateProduct(id: string, data: ProductInput): Promise<ProductCard> {
    return withPrismaFallback(
      async () => {
        const categoryId = await findOrCreateCategoryId(data.category);

        const updated = (await prisma!.product.update({
          where: { id },
          data: {
            name: data.name,
            description: data.description,
            imageUrl: data.imageUrl,
            price: data.price,
            support: data.support,
            active: data.active,
            categoryId,
          },
          include: { category: true },
        })) as ProductRecord;

        return toCard(updated);
      },
      () => ({
        id,
        name: data.name,
        slug: products.find((item) => item.id === id)?.slug ?? slugify(data.name),
        description: data.description,
        imageUrl: data.imageUrl,
        price: data.price,
        category: data.category,
        support: data.support,
        inStock: data.active,
      }),
    );
  }

  async deleteProduct(id: string): Promise<boolean> {
    return withPrismaFallback(
      async () => !!(await prisma!.product.delete({ where: { id } })),
      () => true,
    );
  }
}
