import { StoreFooter, StoreHeader } from "@/modules/storefront/components/chrome";
import type { ReactNode } from "react";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return <><StoreHeader /><main id="main-content">{children}</main><StoreFooter /></>;
}
