import "server-only";
import { getPrisma } from "@/server/db";
import type { Prisma } from "@/generated/prisma/client";
import { BackendError } from "@/server/backend-error";

export async function serializable<T>(run: (tx: Prisma.TransactionClient) => Promise<T>) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await getPrisma().$transaction(run, { isolationLevel: "Serializable" });
    } catch (error) {
      if (attempt >= 2 || !(error && typeof error === "object" && "code" in error && error.code === "P2034")) throw error;
    }
  }
}

const includeOrder = { items: { orderBy: { id: "asc" } } } satisfies Prisma.OrderInclude;
const includeCart = {
  items: { orderBy: { id: "asc" }, include: { variant: { include: { product: { include: {
    images: { orderBy: { position: "asc" }, take: 1 },
  } } } } } },
} satisfies Prisma.CartInclude;

export const commerce = {
  savedProductIds: async (userId: string, ids: string[]) => {
    const rows = await getPrisma().wishlistItem.findMany({
      where: { userId, productId: { in: ids } }, select: { productId: true },
    });
    return rows.map(row => row.productId);
  },
  cart: (userId: string) => getPrisma().cart.findUnique({ where: { userId }, include: includeCart }),
  setCartItem: (userId: string, variantId: string, quantity: number, increment = false) => serializable(async (tx) => {
    const variant = await tx.productVariant.findUniqueOrThrow({
      where: { id: variantId, product: { status: "ACTIVE" } }, select: { inventory: true },
    });
    const cart = await tx.cart.upsert({ where: { userId }, create: { userId }, update: {} });
    const existing = await tx.cartItem.findUnique({ where: { cartId_variantId: { cartId: cart.id, variantId } } });
    const total = quantity + (increment ? existing?.quantity ?? 0 : 0);
    if (total > 99 || variant.inventory < total) throw new BackendError(409, "The requested quantity is unavailable");
    if (!existing && await tx.cartItem.count({ where: { cartId: cart.id } }) >= 100) {
      throw new BackendError(409, "Cart has reached its item limit");
    }
    return tx.cartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId } },
      create: { cartId: cart.id, variantId, quantity: total }, update: { quantity: total },
    });
  }),
  removeCartItem: (userId: string, variantId: string) =>
    getPrisma().cartItem.deleteMany({ where: { variantId, cart: { userId } } }),
  wishlist: (userId: string, skip: number, take: number) =>
    getPrisma().wishlistItem.findMany({
      where: { userId, product: { status: "ACTIVE" } }, include: { product: { include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        variants: { orderBy: { priceMinor: "asc" } },
      } } },
      orderBy: [{ createdAt: "desc" }, { productId: "asc" }], skip, take,
    }),
  addWishlist: (userId: string, productId: string) => serializable(async (tx) => {
    await tx.product.findUniqueOrThrow({ where: { id: productId, status: "ACTIVE" }, select: { id: true } });
    return tx.wishlistItem.upsert({
      where: { userId_productId: { userId, productId } }, create: { userId, productId }, update: {},
    });
  }),
  removeWishlist: (userId: string, productId: string) =>
    getPrisma().wishlistItem.deleteMany({ where: { userId, productId } }),
  addresses: (userId: string) => getPrisma().address.findMany({ where: { userId }, orderBy: { id: "asc" } }),
  createAddress: (data: Prisma.AddressUncheckedCreateInput) => getPrisma().address.create({ data }),
  updateAddress: (userId: string, id: string, data: Prisma.AddressUpdateInput) =>
    getPrisma().address.update({ where: { id, userId }, data }),
  deleteAddress: (userId: string, id: string) => getPrisma().address.delete({ where: { id, userId } }),
  order: (id: string, userId?: string) => getPrisma().order.findUniqueOrThrow({ where: { id, userId }, include: includeOrder }),
  orders: (where: Prisma.OrderWhereInput, skip: number, take: number) => {
    const db = getPrisma();
    return db.$transaction([
      db.order.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip, take }),
      db.order.count({ where }),
    ]);
  },
  checkoutData: async (tx: Prisma.TransactionClient, userId: string, addressId: string) => {
    const address = await tx.address.findUniqueOrThrow({ where: { id: addressId, userId } });
    const cart = await tx.cart.findUnique({ where: { userId }, include: includeCart });
    return { address, cart };
  },
  reserve: (tx: Prisma.TransactionClient, variantId: string, quantity: number) =>
    tx.productVariant.updateMany({
      where: { id: variantId, inventory: { gte: quantity }, product: { status: "ACTIVE" } },
      data: { inventory: { decrement: quantity } },
    }),
  createOrder: (tx: Prisma.TransactionClient, data: Prisma.OrderUncheckedCreateInput) =>
    tx.order.create({ data, include: includeOrder }),
  clearCart: (tx: Prisma.TransactionClient, cartId: string) => tx.cartItem.deleteMany({ where: { cartId } }),
  orderInTransaction: (tx: Prisma.TransactionClient, id: string) => tx.order.findUniqueOrThrow({ where: { id }, include: includeOrder }),
  restock: (tx: Prisma.TransactionClient, id: string, quantity: number) =>
    tx.productVariant.update({ where: { id }, data: { inventory: { increment: quantity } } }),
  updateStatus: (tx: Prisma.TransactionClient, id: string, status: Prisma.OrderUpdateInput["status"]) =>
    tx.order.update({ where: { id }, data: { status }, include: includeOrder }),
  statistics: async () => {
    const db = getPrisma();
    const [customers, products, lowStock, ordersByStatus, revenueByCurrency] = await db.$transaction([
      db.user.count({ where: { role: "CUSTOMER" } }),
      db.product.groupBy({ by: ["status"], orderBy: { status: "asc" }, _count: { _all: true } }),
      db.productVariant.count({ where: { inventory: { lte: 5 }, product: { status: "ACTIVE" } } }),
      db.order.groupBy({ by: ["status"], orderBy: { status: "asc" }, _count: { _all: true } }),
      db.order.groupBy({
        by: ["currency"], orderBy: { currency: "asc" },
        where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } }, _sum: { totalMinor: true },
      }),
    ]);
    return { customers, products, lowStock, ordersByStatus, revenueByCurrency };
  },
};
