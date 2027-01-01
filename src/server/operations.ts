import "server-only";
import { z } from "zod";
import { registration } from "@/modules/accounts/schemas";
import { register } from "@/modules/accounts/services/accounts";
import { category, filters, product, productUpdate, variant } from "@/modules/catalog/schemas";
import { catalog, searchProducts } from "@/modules/catalog/repositories/catalog";
import { address, cartItem, orderStatus } from "@/modules/commerce/schemas";
import { commerce } from "@/modules/commerce/repositories/commerce";
import { changeOrderStatus, checkout } from "@/modules/commerce/services/orders";
import { empty, id, operation, page, pageSize } from "./operation";

const byId = z.object({ id }).strict();
const bySlug = z.object({ slug: id }).strict();
const byVariant = z.object({ variantId: id }).strict();
const byProduct = z.object({ productId: id }).strict();
const pagination = z.object({ page, pageSize });
const adminOrders = pagination.extend({ status: orderStatus.optional() });

function offset(input: z.infer<typeof pagination>) {
  return (input.page - 1) * input.pageSize;
}

async function listProducts(input: z.infer<typeof filters>, admin: boolean) {
  const [items, total] = await searchProducts(input, admin);
  return { items, total, page: input.page, pageSize: input.pageSize };
}

export const operations = {
  register: operation(registration, "public", register),
  categories: operation(empty, "public", catalog.categories),
  category: operation(bySlug, "public", ({ slug }) => catalog.category(slug)),
  products: operation(filters, "public", (input) => listProducts(input, false)),
  product: operation(bySlug, "public", ({ slug }) => catalog.product(slug)),
  adminProducts: operation(filters, "admin", (input) => listProducts(input, true)),
  adminProduct: operation(bySlug, "admin", ({ slug }) => catalog.product(slug, true)),
  createCategory: operation(category, "admin", catalog.createCategory),
  updateCategory: operation(byId.extend({ data: category.partial() }), "admin", ({ id, data }) => catalog.updateCategory(id, data)),
  deleteCategory: operation(byId, "admin", ({ id }) => catalog.deleteCategory(id)),
  createProduct: operation(product, "admin", catalog.createProduct),
  updateProduct: operation(byId.extend({ data: productUpdate }), "admin", ({ id, data }) => catalog.updateProduct(id, data)),
  deleteProduct: operation(byId, "admin", ({ id }) => catalog.deleteProduct(id)),
  createVariant: operation(variant.extend({ productId: id }), "admin", catalog.createVariant),
  updateVariant: operation(byId.extend({ data: variant.partial() }), "admin", ({ id, data }) => catalog.updateVariant(id, data)),
  deleteVariant: operation(byId, "admin", ({ id }) => catalog.deleteVariant(id)),
  deleteImage: operation(byId, "admin", ({ id }) => catalog.deleteImage(id)),
  cart: operation(empty, "user", async (_, user) => (await commerce.cart(user)) ?? { items: [] }),
  setCartItem: operation(cartItem, "user", ({ variantId, quantity }, user) => commerce.setCartItem(user, variantId, quantity)),
  addCartItem: operation(cartItem, "user", ({ variantId, quantity }, user) => commerce.setCartItem(user, variantId, quantity, true)),
  removeCartItem: operation(byVariant, "user", ({ variantId }, user) => commerce.removeCartItem(user, variantId)),
  wishlist: operation(pagination, "user", (input, user) => commerce.wishlist(user, offset(input), input.pageSize)),
  addWishlist: operation(byProduct, "user", ({ productId }, user) => commerce.addWishlist(user, productId)),
  removeWishlist: operation(byProduct, "user", ({ productId }, user) => commerce.removeWishlist(user, productId)),
  addresses: operation(empty, "user", (_, user) => commerce.addresses(user)),
  createAddress: operation(address, "user", (data, user) => commerce.createAddress({ ...data, userId: user })),
  updateAddress: operation(byId.extend({ data: address.partial() }), "user", ({ id, data }, user) => commerce.updateAddress(user, id, data)),
  deleteAddress: operation(byId, "user", ({ id }, user) => commerce.deleteAddress(user, id)),
  checkout: operation(z.object({ addressId: id }).strict(), "user", ({ addressId }, user) => checkout(user, addressId)),
  orders: operation(pagination, "user", async (input, user) => {
    const [items, total] = await commerce.orders({ userId: user }, offset(input), input.pageSize);
    return { items, total, ...input };
  }),
  order: operation(byId, "user", ({ id }, user) => commerce.order(id, user)),
  adminOrders: operation(adminOrders, "admin", async (input) => {
    const [items, total] = await commerce.orders({ status: input.status }, offset(input), input.pageSize);
    return { items, total, page: input.page, pageSize: input.pageSize };
  }),
  adminOrder: operation(byId, "admin", ({ id }) => commerce.order(id)),
  updateOrder: operation(byId.extend({ status: orderStatus }), "admin", ({ id, status }) => changeOrderStatus(id, status)),
  dashboard: operation(empty, "admin", commerce.statistics),
};

export type OperationName = keyof typeof operations;
