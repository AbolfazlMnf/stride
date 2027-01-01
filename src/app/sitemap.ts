import type { MetadataRoute } from "next";
import { getPrisma } from "@/server/db";
import { isPreview, siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isPreview()) return [];
  const root = siteUrl();
  const rows: MetadataRoute.Sitemap = ["/", "/sneakers"].map(path => ({ url: new URL(path, root).href }));
  let cursor: string | undefined;
  for (;;) {
    const products = await getPrisma().product.findMany({
      where: { status: "ACTIVE" }, select: { id: true, slug: true, updatedAt: true },
      orderBy: { id: "asc" }, take: 1000, ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
    rows.push(...products.map(product => ({
      url: new URL("/sneakers/" + encodeURIComponent(product.slug), root).href, lastModified: product.updatedAt,
    })));
    if (products.length < 1000) return rows;
    cursor = products[products.length - 1].id;
  }
}
