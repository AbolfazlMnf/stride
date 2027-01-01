import "server-only";
import type { OrderStatus } from "@/generated/prisma/enums";
import { BackendError } from "@/server/backend-error";
import { commerce, serializable } from "../repositories/commerce";

export function checkout(userId: string, addressId: string) {
  return serializable(async (tx) => {
    const { address, cart } = await commerce.checkoutData(tx, userId, addressId);
    if (!cart?.items.length) throw new BackendError(409, "Cart is empty");
    const currency = cart.items[0].variant.product.currency;
    const items = [...cart.items].sort((a, b) => a.variantId.localeCompare(b.variantId));
    let subtotalMinor = 0;
    const snapshots = [];
    for (const { variant, quantity } of items) {
      if (variant.product.currency !== currency) throw new BackendError(409, "Checkout requires one currency");
      if (variant.product.status !== "ACTIVE") throw new BackendError(409, "A cart product is unavailable");
      subtotalMinor += variant.priceMinor * quantity;
      snapshots.push({
        variantId: variant.id, sku: variant.sku, size: variant.size, colorway: variant.colorway,
        productName: variant.product.name, quantity, unitPriceMinor: variant.priceMinor,
      });
    }
    if (subtotalMinor > 2_147_483_647) throw new BackendError(409, "Cart total exceeds the order limit");
    for (const { variantId, quantity } of snapshots) {
      if (!(await commerce.reserve(tx, variantId, quantity)).count) throw new BackendError(409, "An item is out of stock");
    }
    const order = await commerce.createOrder(tx, {
      userId, status: "PAID", currency, subtotalMinor, totalMinor: subtotalMinor,
      shippingName: address.name, shippingLine1: address.line1, shippingLine2: address.line2,
      shippingCity: address.city, shippingRegion: address.region, shippingPostcode: address.postalCode,
      shippingCountry: address.country, items: { create: snapshots },
    });
    await commerce.clearCart(tx, cart.id);
    return order;
  });
}

export const transitions: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["PAID", "CANCELLED"], PAID: ["SHIPPED", "CANCELLED", "REFUNDED"],
  SHIPPED: ["DELIVERED", "REFUNDED"], DELIVERED: ["REFUNDED"], CANCELLED: [], REFUNDED: [],
};

export function changeOrderStatus(id: string, status: OrderStatus) {
  return serializable(async (tx) => {
    const order = await commerce.orderInTransaction(tx, id);
    if (order.status === status) return order;
    if (!transitions[order.status].includes(status)) throw new BackendError(409, "Invalid order status transition");
    if (status === "CANCELLED") {
      for (const item of order.items) {
        if (item.variantId) await commerce.restock(tx, item.variantId, item.quantity);
      }
    }
    return commerce.updateStatus(tx, id, status);
  });
}
