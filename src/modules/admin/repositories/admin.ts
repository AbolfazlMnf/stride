import "server-only";
import { getPrisma } from "@/server/db";
import { commerce } from "@/modules/commerce/repositories/commerce";
import { Prisma } from "@/generated/prisma/client";
import type { OrderStatus, ProductStatus } from "@/generated/prisma/enums";

export type Filters = { q: string; status: string; page: number };
export const limit = 12;

export async function products({ q, status, page }: Filters) {
  const db = getPrisma();
  const where: Prisma.ProductWhereInput = {
    status: ["ACTIVE", "DRAFT", "ARCHIVED"].includes(status) ? status as ProductStatus : undefined,
    OR: q ? [{ name: { contains: q, mode: "insensitive" } }, { variants: { some: { sku: { contains: q, mode: "insensitive" } } } }] : undefined,
  };
  return Promise.all([db.product.findMany({ where, include: { category: true, variants: true },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip: (page - 1) * limit, take: limit }), db.product.count({ where })]);
}

export async function categories({ q, status, page }: Filters) {
  const db = getPrisma();
  const where: Prisma.CategoryWhereInput = {
    name: q ? { contains: q, mode: "insensitive" } : undefined,
    products: status === "ACTIVE" ? { some: { status: "ACTIVE" } } : status === "DRAFT" ? { none: { status: "ACTIVE" } } : undefined,
  };
  return Promise.all([db.category.findMany({ where, orderBy: [{ name: "asc" }, { id: "asc" }], skip: (page - 1) * limit,
    take: limit, include: { _count: { select: { products: true } }, products: { where: { status: "ACTIVE" }, take: 1, select: { id: true } } } }),
    db.category.count({ where })]);
}

export async function inventory({ q, status, page }: Filters, all = false) {
  const db = getPrisma();
  const where: Prisma.ProductVariantWhereInput = {
    inventory: status === "LOW STOCK" ? { lte: 5 } : status === "IN STOCK" ? { gt: 5 } : undefined,
    OR: q ? [{ sku: { contains: q, mode: "insensitive" } }, { product: { name: { contains: q, mode: "insensitive" } } }] : undefined,
  };
  return Promise.all([db.productVariant.findMany({ where, include: { product: true }, orderBy: { sku: "asc" },
    skip: all ? undefined : (page - 1) * limit, take: all ? undefined : limit }), db.productVariant.count({ where })]);
}

export async function orders({ q, status, page }: Filters, all = false) {
  const db = getPrisma();
  const where: Prisma.OrderWhereInput = {
    status: ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].includes(status) ? status as OrderStatus : undefined,
    OR: q ? [{ id: { endsWith: q.replace(/^#?ST-/i, ""), mode: "insensitive" } }, { shippingName: { contains: q, mode: "insensitive" } }] : undefined,
  };
  return Promise.all([db.order.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: all ? undefined : (page - 1) * limit, take: all ? undefined : limit }), db.order.count({ where })]);
}

export async function dashboard() {
  const db = getPrisma();
  const [stats, [recent], revenue] = await Promise.all([
    commerce.statistics(), orders({ q: "", status: "", page: 1 }),
    db.$queryRaw<{ day: string; currency: string; minor: bigint }[]>`
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, currency, SUM("totalMinor") AS minor
      FROM "Order"
      WHERE status IN ('PAID','SHIPPED','DELIVERED')
      AND "createdAt" >= date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'UTC') - INTERVAL '6 days'
      GROUP BY 1, 2 ORDER BY 1, 2
    `,
  ]);
  const now = Date.now();
  const days = Array.from({ length: 7 }, (_, index) => new Date(now - (6 - index) * 86_400_000));
  return { stats, recent: recent.slice(0, 3), revenue, days };
}

export function createWithVariant(data: Prisma.ProductUncheckedCreateInput, initial: Omit<Prisma.ProductVariantUncheckedCreateInput,"productId">) {
  return getPrisma().product.create({ data: { ...data, variants: { create: initial } } });
}

export async function adjustInventory(id: string, expected: number, inventory: number) {
  return getPrisma().productVariant.updateMany({ where: { id, inventory: expected }, data: { inventory } });
}
