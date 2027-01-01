import { redirect } from "next/navigation";
import { operations } from "@/server/operations";
import { readProfile } from "@/modules/accounts/repositories/accounts";
import { storefrontMutation } from "@/app/actions/storefront";
import { AddressForm, addressLabel } from "@/modules/storefront/components/address-form";
import { OrderSummary } from "@/modules/storefront/components/panels";
import { StoreForm } from "@/modules/storefront/components/form";
import { Field } from "@/modules/storefront/components/field";
import { cartTotals, readCart } from "@/modules/storefront/services/cart";
import { customerSession } from "@/modules/storefront/services/session";

export default async function Checkout() {
  const user = await customerSession("/checkout");
  const [cart, addresses, profile] = await Promise.all([readCart(user.id), operations.addresses({}), readProfile(user.id)]);
  if (!cart?.items.length || cartTotals(cart.items).length !== 1) redirect("/bag");
  return <section className="store-section">
    <h1 className="display">CHECKOUT</h1><p className="intro">Shipping → Payment → Review</p>
    <div className="commerce-layout">
      <div className="checkout-fields">
        <h2 className="eyebrow">CONTACT &amp; DELIVERY</h2>
        <Field label="EMAIL ADDRESS" value={profile.email ?? ""} readOnly type="email" />
        {!addresses.length ? <AddressForm name={profile.name} /> : <details><summary>Add a shipping address</summary><AddressForm name={profile.name} /></details>}
        <StoreForm action={storefrontMutation.bind(null, "checkout")} label="PLACE ORDER →" className="fields" disabled={!addresses.length}>
          {addresses.length > 0 && <label className="store-field"><span>SHIPPING ADDRESS</span>
            <select name="addressId" required>{addresses.map(address => <option value={address.id} key={address.id}>{addressLabel(address)}</option>)}</select>
          </label>}
          <div><h2 className="eyebrow">SHIPPING METHOD</h2><div className="white-panel delivery"><h3>Standard delivery</h3><p className="muted">Free</p></div></div>
          <div><h2 className="eyebrow">PAYMENT</h2><div className="white-panel delivery"><h3>Demo payment</h3><p className="muted">No payment details are required.</p></div></div>
          {!addresses.length && <p className="muted">Save a shipping address before placing an order.</p>}
        </StoreForm>
      </div>
      <OrderSummary totals={cartTotals(cart.items)} />
    </div>
  </section>;
}
