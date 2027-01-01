import Link from "next/link";
import { Heart } from "lucide-react";
import { storefrontMutation } from "@/app/actions/storefront";
import { ProductPhoto } from "./photo";
import { StoreForm } from "./form";
import { money } from "../format";

type CardProduct = {
  id: string; slug: string; name: string; currency: string;
  images: { url: string; alt: string }[];
  variants: { priceMinor: number; colorway: string }[];
};

export function Products({ items, signedIn = false, saved = new Set<string>(), returnTo = "/sneakers" }: {
  items: CardProduct[]; signedIn?: boolean; saved?: ReadonlySet<string>; returnTo?: string;
}) {
  return <ul className="product-grid">{items.map(product => {
    const variant = product.variants.reduce<CardProduct["variants"][number] | undefined>(
      (lowest, next) => !lowest || next.priceMinor < lowest.priceMinor ? next : lowest, undefined,
    );
    const active = saved.has(product.id);
    const heart = <Heart size={16} fill={active ? "currentColor" : "none"} aria-hidden="true" />;
    const label = (active ? "Remove " : "Save ") + product.name + (active ? " from wishlist" : " to wishlist");
    return (
      <li key={product.id} className="product-card">
        <Link href={"/sneakers/" + product.slug} className="product-card-link">
          <ProductPhoto name={product.name} image={product.images[0]} />
          <h3>{product.name}</h3>
          {variant && <p>{variant.colorway}</p>}
        </Link>
        <div className="product-card-meta">
          <strong>{variant ? money(variant.priceMinor, product.currency, true) : "Unavailable"}</strong>
          {signedIn ? (
            <StoreForm action={storefrontMutation.bind(null, active ? "removeWishlist" : "addWishlist")} variant="icon-button"
              label={<><span className="sr-only">{label}</span>{heart}</>}>
              <input type="hidden" name="productId" value={product.id} />
            </StoreForm>
          ) : <Link href={"/login?next=" + encodeURIComponent(returnTo)} aria-label={label}>{heart}</Link>}
        </div>
      </li>
    );
  })}</ul>;
}
