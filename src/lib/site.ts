export function siteUrl() {
  const configured = process.env.SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const url = new URL(configured || (vercel ? `https://${vercel}` : "http://localhost:3000"));
  if (configured && (url.pathname !== "/" || url.search || url.hash || url.username || url.password)) {
    throw new Error("SITE_URL must be an origin without credentials, a path, or query parameters.");
  }
  if (configured && !["http:", "https:"].includes(url.protocol)) throw new Error("Invalid SITE_URL protocol.");
  return url;
}

export const isPreview = () => Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production");
