import type { MetadataRoute } from "next";
import { isPreview, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: isPreview() ? { userAgent: "*", disallow: "/" } : {
      userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/account", "/bag", "/checkout", "/login", "/register"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl()).href,
  };
}
