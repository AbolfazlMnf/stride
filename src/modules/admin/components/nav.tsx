"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = ["Dashboard", "Products", "Categories", "Inventory", "Orders"];

export function AdminNav() {
  const pathname = usePathname();
  return <nav aria-label="Admin workspace"><p>WORKSPACE</p>
    {sections.map((label, index) => {
      const href = index ? "/admin/" + label.toLowerCase() : "/admin";
      return <Link href={href} key={href} aria-current={(index ? pathname.startsWith(href) : pathname === href) ? "page" : undefined}
        onClick={event => event.currentTarget.closest("details")?.removeAttribute("open")}>{label}</Link>;
    })}
    <Link href="/account">Settings ↗</Link>
  </nav>;
}
