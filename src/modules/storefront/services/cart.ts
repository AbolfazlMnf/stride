import "server-only";
import { cache } from "react";
import { commerce } from "@/modules/commerce/repositories/commerce";

export const readCart = cache(commerce.cart);

export function cartTotals(items: NonNullable<Awaited<ReturnType<typeof readCart>>>["items"]) {
  const totals = new Map<string, number>();
  for (const { quantity, variant } of items) {
    const { currency } = variant.product;
    totals.set(currency, (totals.get(currency) ?? 0) + quantity * variant.priceMinor);
  }
  return [...totals];
}
