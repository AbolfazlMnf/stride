"use client";

import { useState } from "react";
import Link from "next/link";
import { storefrontMutation } from "@/app/actions/storefront";
import { StoreForm } from "./form";
import { money } from "../format";

type Variant = { id: string; size: string; colorway: string; priceMinor: number; inventory: number };

export function ProductBuy({ productId, variants, currency, signedIn, saved, slug, description }: {
  productId: string; variants: Variant[]; currency: string; signedIn: boolean; saved: boolean; slug: string; description: string;
}) {
  const colors = [...new Set(variants.map(item => item.colorway))];
  const [color, setColor] = useState(colors[0]);
  const [selected, setSelected] = useState("");
  const sizes = variants.filter(item => item.colorway === color)
    .sort((a, b) => a.size.localeCompare(b.size, "en", { numeric: true }));
  const variant = sizes.find(item => item.id === selected);
  const price = variant?.priceMinor ?? sizes[0]?.priceMinor;
  const signIn = "/login?next=" + encodeURIComponent("/sneakers/" + slug);
  return <>
    {price !== undefined && <p className="detail-price">{money(price, currency)}</p>}
    <p className="muted">{description}</p>
    {colors.length > 1 ? <label className="store-field"><span>COLOR</span><select value={color} onChange={event => {
      setColor(event.target.value);
      setSelected("");
    }}>{colors.map(value => <option key={value}>{value}</option>)}</select></label> : color && <p className="eyebrow">COLOR / {color}</p>}
    {sizes.length > 0 && <fieldset className="size-picker">
      <legend>SELECT SIZE (US)</legend>
      <details className="size-guide"><summary>Size guide</summary><p>Sizes are listed in US sizing. Compare with the US size on your current sneakers.</p></details>
      <div>{sizes.map(item => <button type="button" key={item.id} aria-pressed={selected === item.id}
        disabled={!item.inventory} onClick={() => setSelected(item.id)}>{item.size.replace(/^US\s+/i, "")}</button>)}</div>
    </fieldset>}
    {signedIn ? <>
      <fieldset disabled={!variant} className="buy-action">
        <StoreForm action={storefrontMutation.bind(null, "addCartItem")} label={"ADD TO BAG" + (price === undefined ? "" : " — " + money(price, currency, true)) + " →"}>
          <input type="hidden" name="variantId" value={selected} /><input type="hidden" name="quantity" value="1" />
        </StoreForm>
      </fieldset>
      {!variant && <p className="muted">Select an available size.</p>}
      <StoreForm action={storefrontMutation.bind(null, saved ? "removeWishlist" : "addWishlist")}
        label={saved ? "♥  REMOVE FROM WISHLIST" : "♡  SAVE TO WISHLIST"} variant="secondary">
        <input type="hidden" name="productId" value={productId} />
      </StoreForm>
    </> : <>
      <Link className="store-button" href={signIn}>SIGN IN TO ADD TO BAG →</Link>
      <Link className="store-button secondary" href={signIn}>♡  SAVE TO WISHLIST</Link>
    </>}
  </>;
}
