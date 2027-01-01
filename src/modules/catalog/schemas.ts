import { z } from "zod";
import { id, page, pageSize } from "@/server/operation";

const slug = z.string().trim().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const label = z.string().trim().min(1).max(120);
const price = z.number().int().min(0).max(10_000_000);
export const productStatus = z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]);
export const category = z.object({ slug, name: label, description: z.string().trim().max(1000).nullable().optional() }).strict();
export const product = z.object({
  categoryId: id, slug, name: label, brand: label, description: z.string().trim().min(1).max(10_000),
  currency: z.string().regex(/^[A-Z]{3}$/).default("USD"), status: productStatus.default("DRAFT"),
}).strict();
export const productUpdate = product.partial().omit({ currency: true }).strict();
export const variant = z.object({
  sku: label, size: label, colorway: label, priceMinor: price, inventory: z.number().int().min(0).max(1_000_000),
}).strict();
export const filters = z.object({
  q: z.string().trim().max(120).optional(), category: slug.optional(), size: label.optional(),
  color: label.optional(), minPrice: z.coerce.number().int().min(0).max(10_000_000).optional(),
  maxPrice: z.coerce.number().int().min(0).max(10_000_000).optional(),
  inStock: z.enum(["true", "false"]).optional(), page, pageSize,
  sort: z.enum(["newest", "name"]).default("newest"),
}).refine((v) => v.minPrice === undefined || v.maxPrice === undefined || v.minPrice <= v.maxPrice, {
  path: ["maxPrice"], message: "Maximum price must be at least the minimum price",
});
