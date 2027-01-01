import type { Metadata } from "next";
import type { ReactNode } from "react";
import { isPreview, siteUrl } from "@/lib/site";
import "@fontsource/barlow-condensed/latin-900.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "./globals.css";
import "./storefront.css";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: "STRIDE — Move Different", template: "%s | STRIDE" },
  description: "Discover STRIDE sneakers built for everyday movement. Explore the latest styles and find your next rotation.",
  openGraph: { type: "website", siteName: "STRIDE", title: "STRIDE — Move Different", description: "Sneakers built for everyday movement." },
  twitter: { card: "summary", title: "STRIDE — Move Different" },
  robots: isPreview() ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
