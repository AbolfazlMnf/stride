import { Field } from "@/modules/storefront/components/field";
import { StoreForm } from "@/modules/storefront/components/form";
import { ButtonLink } from "@/components/ui/store-button";
import { ProductPhoto } from "@/modules/storefront/components/photo";
import { adminMutation, saveProduct } from "@/app/actions/admin";
import { operations } from "@/server/operations";
import { Heading } from "./shared";
import { Upload } from "./upload";
import { ProductForm } from "./product-form";

type Product = Awaited<ReturnType<typeof operations.adminProduct>>;
type Variant = Product["variants"][number];

function VariantFields({ currency, variant }: { currency: string; variant?: Variant }) {
  const digits = new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return <>
    <input type="hidden" name="currency" value={currency} />
    <Field label="SKU" name="sku" required defaultValue={variant?.sku} placeholder="STR-" />
    <Field label="PRICE" name="price" required inputMode="decimal" placeholder="0.00"
      defaultValue={variant ? (variant.priceMinor / 10 ** digits).toFixed(digits) : undefined} />
    <Field label="SIZE" name="size" required placeholder="US 9" defaultValue={variant?.size} />
    <Field label="COLORWAY" name="colorway" required defaultValue={variant?.colorway} />
    {!variant && <Field label="AVAILABLE STOCK" name="inventory" type="number" min={0} max={1000000} required defaultValue={0} />}
  </>;
}

export async function Editor({ product }: { product?: Product }) {
  const categories = await operations.categories({});
  const title = product ? "Edit product" : "Create product";
  return <>
    <Heading title={title} description={product ? "Update product information and variants." : "Add a sneaker to the catalog."} />
    <ProductForm action={saveProduct.bind(null, product?.id ?? null)}
      label={product ? "SAVE CHANGES" : "PUBLISH PRODUCT"} disabled={!categories.length}
      details={<>
        <h2>Product details</h2>
        <Field label="PRODUCT NAME" name="name" required defaultValue={product?.name} placeholder="Enter product name" />
        <Field label="SLUG" name="slug" required defaultValue={product?.slug} />
        <Field label="BRAND" name="brand" required defaultValue={product?.brand ?? "STRIDE"} />
        <label className="store-field"><span>CATEGORY</span><select name="categoryId" required defaultValue={product?.categoryId}>
          {!categories.length && <option value="">Create a category first</option>}
          {categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
        <label className="store-field"><span>DESCRIPTION</span><textarea name="description" required defaultValue={product?.description}
          placeholder="Describe this sneaker…" /></label>
        {!product && <><h2>Variants &amp; sizing</h2><VariantFields currency="USD" /></>}
      </>}
      media={<>
        <h2>Media &amp; status</h2>
        {product ? <ProductPhoto name={product.name} image={product.images[0]} /> : <p className="admin-upload">Save the product to add images.</p>}
        <label className="store-field"><span>STATUS</span><select name="status" defaultValue={product?.status ?? "ACTIVE"}>
          <option value="DRAFT">Draft</option><option value="ACTIVE">Active</option><option value="ARCHIVED">Archived</option>
        </select></label>
        {!categories.length && <ButtonLink className="secondary" href="/admin/categories">ADD CATEGORY</ButtonLink>}
        {product && <a href="#media">MANAGE IMAGES ↓</a>}
      </>} />
    {product && <div className="admin-editor-supplement">
      <section className="white-panel fields"><h2>Variants &amp; sizing</h2>
        {product.variants.map(variant => <details key={variant.id}><summary>{variant.size} · {variant.colorway} · {variant.sku}</summary>
          <StoreForm className="fields" action={adminMutation.bind(null, "updateVariant", variant.id)} label="SAVE VARIANT">
            <VariantFields variant={variant} currency={product.currency} /></StoreForm>
          <StoreForm action={adminMutation.bind(null, "deleteVariant", variant.id)} label="DELETE VARIANT" variant="secondary" />
        </details>)}
        <details><summary>+ ADD VARIANT</summary><StoreForm className="fields" action={adminMutation.bind(null, "createVariant", product.id)} label="ADD VARIANT">
          <VariantFields currency={product.currency} /></StoreForm></details>
      </section>
      <section className="white-panel fields" id="media"><h2>Product images</h2>
        {product.images.map(image => <div key={image.id}><ProductPhoto name={product.name} image={image} />
          <details><summary>Image options</summary><StoreForm action={adminMutation.bind(null, "deleteImage", image.id)} label="REMOVE IMAGE" variant="secondary" /></details></div>)}
        <Upload productId={product.id} position={Math.max(-1, ...product.images.map(image => image.position)) + 1} />
      </section>
      <details className="white-panel"><summary>Delete product</summary><p>Deleting this product removes it and its variants from the catalog.</p>
        <StoreForm action={adminMutation.bind(null, "deleteProduct", product.id)} label="CONFIRM DELETE" variant="secondary" /></details>
    </div>}
  </>;
}
