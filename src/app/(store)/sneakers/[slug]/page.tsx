import Link from "next/link";
import type { Metadata } from "next";
import { cache } from "react";
const readProduct = cache((slug: string) => operations.product({ slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await readProduct(slug).catch(() => null);
  if (!product) return { title: "Product unavailable", robots: { index: false } };
  return { title: product.name, description: product.description.slice(0, 160),
    alternates: { canonical: "/sneakers/" + encodeURIComponent(product.slug) },
    openGraph: { title: product.name, description: product.description.slice(0, 160),
      images: product.images.slice(0, 1).map(image => ({ url: image.url, alt: image.alt })) } };
}
import { notFound } from "next/navigation";
import { operations } from "@/server/operations";
import { publicError } from "@/server/backend-error";
import { Products } from "@/modules/storefront/components/products";
import { ProductBuy } from "@/modules/storefront/components/product-buy";
import { Gallery } from "@/modules/storefront/components/gallery";
import { wishlistState } from "@/modules/storefront/services/catalog";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, { items }] = await Promise.all([
    readProduct(slug).catch(error => {
      if (publicError(error).status === 404) notFound();
      throw error;
    }),
    operations.products({ pageSize: 4 }),
  ]);
  const related = items.filter(item => item.id !== product.id).slice(0, 3);
  const state = await wishlistState([product.id, ...related.map(item => item.id)]);
  return <>
    <section className="store-section">
      <p className="eyebrow breadcrumb"><Link href="/">HOME</Link> / <Link href="/sneakers">SNEAKERS</Link> / {product.name}</p>
      <div className="product-layout">
        <Gallery key={product.id} name={product.name} images={product.images.map(({ url, alt }) => ({ url, alt }))} />
        <div className="product-copy">
          <p className="eyebrow accent-text">NEW DROP / {product.category.name}</p>
          <h1 className="display">{product.name}</h1>
          <ProductBuy productId={product.id} variants={product.variants} currency={product.currency}
            signedIn={state.signedIn} saved={state.saved.has(product.id)} slug={slug} description={product.description} />
          <div className="product-disclosures">
            <details><summary>DETAILS</summary><p>{product.description}</p></details>
            <details><summary>SHIPPING &amp; RETURNS</summary><p><Link href="/info/shipping">Shipping information</Link> · <Link href="/info/returns">Returns information</Link></p></details>
          </div>
        </div>
      </div>
    </section>
    {!!related.length && <section className="store-section"><h2 className="display section-title">YOU MAY ALSO LIKE</h2>
      <Products items={related} {...state} returnTo={"/sneakers/" + slug} /></section>}
  </>;
}
