import type { Metadata } from "next";
import type { ReactNode } from "react";
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Checkout" };
export default function Layout({ children }: { children: ReactNode }) { return children; }
