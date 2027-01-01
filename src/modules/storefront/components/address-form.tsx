import { storefrontMutation } from "@/app/actions/storefront";
import { Field } from "./field";
import { StoreForm } from "./form";

type Address = { id: string; name: string; line1: string; line2: string | null; city: string; region: string | null; postalCode: string; country: string };

export function addressLabel(address: Address) {
  return [address.line1, address.line2, address.city, address.region, address.postalCode, address.country].filter(Boolean).join(", ");
}

export function AddressForm({ address, name }: { address?: Address; name?: string | null }) {
  return <StoreForm action={storefrontMutation.bind(null, address ? "updateAddress" : "createAddress")} className="fields"
    label={address ? "SAVE ADDRESS" : "ADD ADDRESS"}>
    {address && <input type="hidden" name="id" value={address.id} />}
    <Field label="FULL NAME" name="name" autoComplete="shipping name" defaultValue={address?.name ?? name ?? ""} required maxLength={160} />
    <Field label="STREET ADDRESS" name="line1" autoComplete="shipping address-line1" defaultValue={address?.line1} required maxLength={160} />
    <Field label="APARTMENT OR UNIT (OPTIONAL)" name="line2" autoComplete="shipping address-line2" defaultValue={address?.line2 ?? ""} maxLength={160} />
    <Field label="CITY" name="city" autoComplete="shipping address-level2" defaultValue={address?.city} required maxLength={160} />
    <Field label="STATE OR REGION (OPTIONAL)" name="region" autoComplete="shipping address-level1" defaultValue={address?.region ?? ""} maxLength={160} />
    <Field label="POSTAL CODE" name="postalCode" autoComplete="shipping postal-code" defaultValue={address?.postalCode} required maxLength={24} />
    <Field label="COUNTRY CODE" name="country" autoComplete="shipping country" defaultValue={address?.country ?? "US"} required minLength={2} maxLength={2} pattern="[A-Za-z]{2}" />
  </StoreForm>;
}
