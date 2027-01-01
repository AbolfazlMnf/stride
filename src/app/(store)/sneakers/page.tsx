import Link from "next/link";
import type { Metadata } from "next";
export async function generateMetadata({ searchParams }: { searchParams: Promise<Query> }): Promise<Metadata> {
  const query = await searchParams;
  return { title: "All sneakers", alternates: { canonical: "/sneakers" },
    robots: Object.keys(query).length ? { index: false, follow: true } : undefined };
}
import { operations } from "@/server/operations";
import { ButtonLink } from "@/components/ui/store-button";
import { Products } from "@/modules/storefront/components/products";
import { catalogPage, wishlistState, type Query } from "@/modules/storefront/services/catalog";

export default async function Sneakers({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const [{ listing, params, invalid }, categories] = await Promise.all([catalogPage(query), operations.categories({})]);
  const saved = await wishlistState(listing.items.map(item => item.id));
  const href = (changes: Record<string, string | undefined> = {}) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...params, ...changes })) if (typeof value === "string") search.set(key, value);
    return "/sneakers" + (search.size ? "?" + search : "");
  };
  return <section className="store-section listing">
    <p className="eyebrow breadcrumb"><Link href="/">HOME</Link> / ALL SNEAKERS</p>
    <h1 className="display">ALL SNEAKERS</h1>
    <p className="intro">{listing.total} {listing.total === 1 ? "style" : "styles"} engineered for everyday movement.</p>
    <div className="filter-bar">
      <nav aria-label="Categories"><Link aria-current={!params.category ? "page" : undefined} href={href({ page: undefined, category: undefined })}>ALL</Link>
        {categories.map(category => <Link key={category.id} aria-current={params.category === category.slug ? "page" : undefined}
          href={href({ category: category.slug, page: undefined })}>{category.name.toUpperCase()}</Link>)}
      </nav>
      <details id="catalog-search" open={params.search === "1" || Boolean(params.q) || undefined}>
        <summary>FILTERS + <span> / SORT: {params.sort === "name" ? "NAME" : "NEWEST"}</span></summary>
        <form className="catalog-filters" action="/sneakers">
          <label>Search <input name="q" type="search" maxLength={120} defaultValue={params.q} /></label>
          <label>Category <select name="category" defaultValue={params.category ?? ""}><option value="">All</option>
            {categories.map(category => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label>
          <label>Size <input name="size" maxLength={120} defaultValue={params.size} placeholder="US 9" /></label>
          <label>Color <input name="color" maxLength={120} defaultValue={params.color} /></label>
          <label>Sort <select name="sort" defaultValue={params.sort ?? "newest"}><option value="newest">Newest</option><option value="name">Name</option></select></label>
          <label className="stock-filter"><input type="checkbox" name="inStock" value="true" defaultChecked={params.inStock === "true"} /> In stock</label>
          <button className="store-button">APPLY FILTERS</button>
        </form>
      </details>
    </div>
    {invalid && <p role="alert" className="form-error">Some filters were invalid. Showing all sneakers.</p>}
    {listing.items.length ? <Products items={listing.items} {...saved} returnTo={href()} /> : <p>No sneakers match these filters.</p>}
    <nav className="pagination" aria-label="Catalog pages">
      {listing.page > 1 && <ButtonLink className="secondary" href={href({ page: String(listing.page - 1) })}>PREVIOUS</ButtonLink>}
      {listing.page * listing.pageSize < listing.total && <ButtonLink className="secondary" href={href({ page: String(listing.page + 1) })}>LOAD MORE</ButtonLink>}
    </nav>
  </section>;
}
