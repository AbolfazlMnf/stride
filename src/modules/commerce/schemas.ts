import { z } from "zod";
import { id } from "@/server/operation";

const line = z.string().trim().min(1).max(160);
export const address = z.object({
  name: line, line1: line, line2: line.nullable().optional(), city: line, region: line.nullable().optional(),
  postalCode: z.string().trim().min(1).max(24), country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),
}).strict();
export const cartItem = z.object({ variantId: id, quantity: z.number().int().min(1).max(99) }).strict();
export const orderStatus = z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]);
