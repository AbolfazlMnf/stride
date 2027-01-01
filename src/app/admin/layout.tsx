import type { ReactNode } from "react";
import type { Metadata } from "next";
export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Admin studio" };
import Link from "next/link";
import { adminAccess } from "@/modules/admin/services/access";
import { readProfile } from "@/modules/accounts/repositories/accounts";
import { AdminNav } from "@/modules/admin/components/nav";
import "./admin.css";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { id } = await adminAccess();
  const profile = await readProfile(id);
  const name = profile.name || "Administrator";
  const initials = name.split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  return <div className="admin-root">
    <header className="admin-top"><Link href="/admin" className="wordmark">STRIDE.</Link>
      <span className="admin-identity">ADMIN STUDIO / {name.toUpperCase()}</span>
      <details className="admin-mobile-nav"><summary>MENU <span>{initials.toUpperCase()}</span></summary><AdminNav /></details>
    </header>
    <div className="admin-shell"><aside className="admin-sidebar"><AdminNav /></aside>
      <main className="admin-main">{children}</main></div>
  </div>;
}
