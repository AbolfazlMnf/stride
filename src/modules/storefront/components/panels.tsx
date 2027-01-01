import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink, StoreButton } from "@/components/ui/store-button";
import { signOutForm } from "@/app/actions/storefront";
import { money } from "../format";

export function StatePanel({ eyebrow, title, description, label, href, children }: {
  eyebrow: string; title: string; description: string; label: string; href: string; children?: ReactNode;
}) {
  return <section className="store-section"><div className="state-panel">
    <p className={"eyebrow " + (eyebrow === "ORDER CONFIRMED" ? "success-text" : "accent-text")}>{eyebrow}</p>
    <h1 className="display">{title}</h1><p className="muted">{description}</p>
    <div className="state-actions"><ButtonLink href={href}>{label}</ButtonLink>{children}</div>
  </div></section>;
}

export function AccountPanel({ title, name, tab, children }: {
  title: string; name?: string | null; tab: "profile" | "wishlist" | "orders"; children: ReactNode;
}) {
  const tabs = [["profile", "PROFILE", "/account"], ["wishlist", "WISHLIST", "/account/wishlist"], ["orders", "ORDERS", "/account/orders"]];
  return <section className="store-section">
    <h1 className="display">{title}</h1><p className="intro">Welcome back{name ? ", " + name.split(" ")[0] : ""}.</p>
    <div className="account-layout">
      <nav className="account-menu" aria-label="Account">
        {tabs.map(([key, label, href]) => <Link key={key} href={href} aria-current={tab === key ? "page" : undefined}>{label}</Link>)}
        <form action={signOutForm}><StoreButton className="text-button">SIGN OUT</StoreButton></form>
      </nav>
      <div className="account-content">{children}</div>
    </div>
  </section>;
}

export function OrderSummary({ totals, children }: { totals: [string, number][]; children?: ReactNode }) {
  const amount = totals.map(([currency, minor]) => money(minor, currency)).join(" + ");
  return <aside className="white-panel order-summary" aria-label="Order summary">
    <h2>Order summary</h2>
    <dl><div><dt>Subtotal</dt><dd>{amount}</dd></div><div><dt>Shipping</dt><dd>Free</dd></div>
      <div><dt>Tax</dt><dd>Calculated at checkout</dd></div><div className="total"><dt>Total</dt><dd>{amount}</dd></div></dl>
    {children}
  </aside>;
}
