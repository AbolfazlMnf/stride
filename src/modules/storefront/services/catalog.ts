import "server-only";
import { operations } from "@/server/operations";
import { filters } from "@/modules/catalog/schemas";
import { storefrontSession } from "./session";
import { commerce } from "@/modules/commerce/repositories/commerce";

export type Query = Record<string, string | string[] | undefined>;

export async function catalogPage(query: Query) {
  const params = Object.fromEntries(Object.entries(query).filter(([, value]) => typeof value === "string" && value !== ""));
  const parsed = filters.safeParse({ ...params, pageSize: 6 });
  const listing = await operations.products(parsed.success ? parsed.data : { pageSize: 6 });
  return { listing, params, invalid: !parsed.success };
}

export async function wishlistState(ids: string[]) {
  const session = await storefrontSession();
  const userId = session?.user?.id;
  return { signedIn: Boolean(userId), saved: new Set(userId ? await commerce.savedProductIds(userId, ids) : []) };
}
