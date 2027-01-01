import "server-only";
import type { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/db";
import type { filters } from "../schemas";

const details = {
  category: true,
  variants: { orderBy: { sku: "asc" } },
  images: { orderBy: { position: "asc" } },
} satisfies Prisma.ProductInclude;

export function searchProducts(input: z.infer<typeof filters>, admin: boolean) {
  const db = getPrisma();
  const variant: Prisma.ProductVariantWhereInput = {
    size: input.size ? { equals: input.size, mode: "insensitive" } : undefined,
    colorway: input.color ? { contains: input.color, mode: "insensitive" } : undefined,
    priceMinor: input.minPrice !== undefined || input.maxPrice !== undefined
      ? { gte: input.minPrice, lte: input.maxPrice } : undefined,
    inventory: input.inStock === "true" ? { gt: 0 } : undefined,
  };
  const where: Prisma.ProductWhereInput = {
    status: admin ? undefined : "ACTIVE",
    category: input.category ? { slug: input.category } : undefined,
    OR: input.q ? [
      { name: { contains: input.q, mode: "insensitive" } },
      { brand: { contains: input.q, mode: "insensitive" } },
      { description: { contains: input.q, mode: "insensitive" } },
    ] : undefined,
    variants: Object.values(variant).some((value) => value !== undefined) ? { some: variant } : undefined,
  };
  return db.$transaction([
    db.product.findMany({
      where, include: details, skip: (input.page - 1) * input.pageSize, take: input.pageSize,
      orderBy: input.sort === "name" ? [{ name: "asc" }, { id: "asc" }] : [{ createdAt: "desc" }, { id: "desc" }],
    }),
    db.product.count({ where }),
  ]);
}

export const catalog = {
  categories: () => getPrisma().category.findMany({ orderBy: [{ name: "asc" }, { id: "asc" }] }),
  category: (slug: string) => getPrisma().category.findUniqueOrThrow({ where: { slug } }),
  product: (slug: string, admin = false) => getPrisma().product.findUniqueOrThrow({
    where: { slug, status: admin ? undefined : "ACTIVE" }, include: details,
  }),
  createCategory: (data: Prisma.CategoryCreateInput) => getPrisma().category.create({ data }),
  updateCategory: (id: string, data: Prisma.CategoryUpdateInput) => getPrisma().category.update({ where: { id }, data }),
  deleteCategory: (id: string) => getPrisma().category.delete({ where: { id } }),
  createProduct: (data: Prisma.ProductUncheckedCreateInput) => getPrisma().product.create({ data }),
  updateProduct: (id: string, data: Prisma.ProductUncheckedUpdateInput) => getPrisma().product.update({ where: { id }, data }),
  deleteProduct: (id: string) => getPrisma().product.delete({ where: { id } }),
  createVariant: (data: Prisma.ProductVariantUncheckedCreateInput) => getPrisma().productVariant.create({ data }),
  updateVariant: (id: string, data: Prisma.ProductVariantUpdateInput) => getPrisma().productVariant.update({ where: { id }, data }),
  deleteVariant: (id: string) => getPrisma().productVariant.delete({ where: { id } }),
  addImage: (data: Prisma.ProductImageUncheckedCreateInput) => getPrisma().productImage.create({ data }),
  deleteImage: (id: string) => getPrisma().productImage.delete({ where: { id } }),
  productExists: (id: string) => getPrisma().product.findUniqueOrThrow({ where: { id }, select: { id: true } }),
};
