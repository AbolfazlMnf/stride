import Link from "next/link";
import { storefrontMutation } from "@/app/actions/storefront";
import { ButtonLink } from "@/components/ui/store-button";
import { StoreForm } from "@/modules/storefront/components/form";
import { ProductPhoto } from "@/modules/storefront/components/photo";
import { OrderSummary, StatePanel } from "@/modules/storefront/components/panels";
import { money } from "@/modules/storefront/format";
import { cartTotals, readCart } from "@/modules/storefront/services/cart";
import { storefrontSession } from "@/modules/storefront/services/session";

export default async function Bag() {
  const user = (await storefrontSession())?.user;
  const items = user?.id ? (await readCart(user.id))?.items ?? [] : [];
  if (!items.length) return <StatePanel eyebrow="STRIDE / BAG" title="YOUR BAG IS EMPTY."
    description="Find something that moves you." href="/sneakers" label="EXPLORE SNEAKERS →" />;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const totals = cartTotals(items);
  return <section className="store-section">
    <h1 className="display">YOUR BAG</h1><p className="intro">{count} {count === 1 ? "item" : "items"} in your rotation.</p>
    <div className="commerce-layout">
      <div><ul className="bag-items">{items.map(({ id, variant, quantity }) => <li key={id}>
        <ProductPhoto name={variant.product.name} image={variant.product.images[0]} />
        <div><h2><Link href={"/sneakers/" + variant.product.slug}>{variant.product.name}</Link></h2>
          <p className="muted">{variant.colorway} / {variant.size}</p>
          <div className="bag-quantity"><strong>{money(variant.priceMinor, variant.product.currency, true)}</strong>
            {[-1, 1].map(change => {
              const next = quantity + change;
              const allowed = next >= 1 && next <= Math.min(99, variant.inventory);
              return change === 1 ? <div className="quantity-control" key={change}><span aria-label="Quantity">{quantity}</span>
                {allowed && <Quantity variantId={variant.id} next={next} change={change} name={variant.product.name} />}</div>
                : allowed ? <Quantity key={change} variantId={variant.id} next={next} change={change} name={variant.product.name} /> : null;
            })}
          </div>
          <StoreForm action={storefrontMutation.bind(null, "removeCartItem")} label="Remove" variant="text-button">
            <input type="hidden" name="variantId" value={variant.id} />
          </StoreForm>
        </div>
      </li>)}</ul><ButtonLink className="secondary" href="/sneakers">CONTINUE SHOPPING</ButtonLink></div>
      <OrderSummary totals={totals}>{totals.length === 1
        ? <ButtonLink href="/checkout">CHECKOUT →</ButtonLink>
        : <p role="status">Your bag must contain items in one currency to check out.</p>}</OrderSummary>
    </div>
  </section>;
}

function Quantity({ variantId, next, change, name }: { variantId: string; next: number; change: number; name: string }) {
  return <StoreForm action={storefrontMutation.bind(null, "setCartItem")} variant="text-button"
    label={<><span aria-hidden="true">{change < 0 ? "−" : "+"}</span><span className="sr-only">{change < 0 ? "Decrease" : "Increase"} quantity of {name}</span></>}>
    <input type="hidden" name="variantId" value={variantId} /><input type="hidden" name="quantity" value={next} />
  </StoreForm>;
}
