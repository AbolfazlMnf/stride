import { operations } from "@/server/operations";
import { readProfile } from "@/modules/accounts/repositories/accounts";
import { storefrontMutation, updateProfileForm } from "@/app/actions/storefront";
import { AccountPanel } from "@/modules/storefront/components/panels";
import { AddressForm, addressLabel } from "@/modules/storefront/components/address-form";
import { StoreForm } from "@/modules/storefront/components/form";
import { Field } from "@/modules/storefront/components/field";
import { customerSession } from "@/modules/storefront/services/session";

export default async function Profile() {
  const user = await customerSession("/account");
  const [profile, addresses] = await Promise.all([readProfile(user.id), operations.addresses({})]);
  return <AccountPanel title="MY ACCOUNT" name={profile.name} tab="profile">
    <div className="white-panel profile-panel">
      <h2>Personal information</h2>
      <StoreForm action={updateProfileForm} label="SAVE CHANGES" className="fields">
        <Field label="FULL NAME" name="name" defaultValue={profile.name ?? ""} autoComplete="name" required maxLength={100} />
        <Field label="EMAIL ADDRESS" name="email" type="email" defaultValue={profile.email ?? ""} autoComplete="email" required maxLength={254} />
        <Field label="PHONE" name="phone" type="tel" defaultValue={profile.phone ?? ""} autoComplete="tel" maxLength={32} />
      </StoreForm>
    </div>
    <div className="white-panel">
      <h2>Shipping addresses</h2>
      {addresses.map(address => <div key={address.id} className="address-entry">
        <p className="muted">{addressLabel(address)}</p>
        <details><summary className="store-button secondary">EDIT ADDRESS</summary><AddressForm address={address} />
          <StoreForm action={storefrontMutation.bind(null, "deleteAddress")} label="REMOVE ADDRESS" variant="secondary">
            <input type="hidden" name="id" value={address.id} />
          </StoreForm>
        </details>
      </div>)}
      <details><summary className="store-button secondary">ADD AN ADDRESS</summary><AddressForm name={profile.name} /></details>
    </div>
  </AccountPanel>;
}
