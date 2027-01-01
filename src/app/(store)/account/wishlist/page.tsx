import { operations } from "@/server/operations";
import { readProfile } from "@/modules/accounts/repositories/accounts";
import { ButtonLink } from "@/components/ui/store-button";
import { AccountPanel, StatePanel } from "@/modules/storefront/components/panels";
import { Products } from "@/modules/storefront/components/products";
import { customerSession } from "@/modules/storefront/services/session";
import type { Query } from "@/modules/storefront/services/catalog";

export default async function Wishlist({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await customerSession("/account/wishlist");
  const query = await searchParams;
  const page = typeof query.page === "string" && /^[1-9]\d{0,2}$/.test(query.page) ? Number(query.page) : 1;
  const [profile, rows] = await Promise.all([readProfile(user.id), operations.wishlist({ page, pageSize: 12 })]);
  if (!rows.length && page === 1) return <StatePanel eyebrow="STRIDE / WISHLIST" title="NOTHING SAVED YET."
    description="Save favorites to build your next rotation." href="/sneakers" label="EXPLORE COLLECTION →" />;
  return <AccountPanel title="YOUR WISHLIST" name={profile.name} tab="wishlist">
    <Products items={rows.map(row => row.product)} signedIn saved={new Set(rows.map(row => row.productId))} />
    <nav className="pagination" aria-label="Wishlist pages">
      {page > 1 && <ButtonLink className="secondary" href={"/account/wishlist?page=" + (page - 1)}>PREVIOUS</ButtonLink>}
      {rows.length === 12 && page < 999 && <ButtonLink className="secondary" href={"/account/wishlist?page=" + (page + 1)}>MORE</ButtonLink>}
    </nav>
  </AccountPanel>;
}
