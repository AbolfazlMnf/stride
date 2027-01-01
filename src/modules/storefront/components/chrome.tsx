import Link from "next/link";
import { storefrontSession } from "../services/session";
import { readCart } from "../services/cart";

const sections = [
  ["NEW DROPS", "/sneakers?sort=newest"], ["MEN", "/sneakers?category=men"],
  ["WOMEN", "/sneakers?category=women"], ["COLLECTIONS", "/sneakers"],
];

export async function StoreHeader() {
  const session = await storefrontSession();
  const cart = session?.user?.id ? await readCart(session.user.id) : null;
  const count = cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;
  const account = session?.user?.id ? "/account" : "/login";
  return (
    <header className="store-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="announcement">FREE SHIPPING ON ORDERS OVER $150</div>
      <div className="store-nav">
        <Link className="wordmark" href="/" aria-label="STRIDE home">STRIDE.</Link>
        <nav className="desktop-menu" aria-label="Collections">{sections.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</nav>
        <nav className="nav-tools" aria-label="Store tools">
          <Link className="desktop-tool" href="/sneakers?search=1#catalog-search">SEARCH</Link>
          <Link className="desktop-tool" href={account}>ACCOUNT</Link>
          <details className="mobile-menu">
            <summary>MENU</summary>
            <div>{sections.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
              <Link href="/sneakers?search=1#catalog-search">SEARCH</Link><Link href={account}>ACCOUNT</Link></div>
          </details>
          <Link href="/bag">BAG ({count})</Link>
        </nav>
      </div>
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer className="store-footer">
      <Link className="wordmark" href="/" aria-label="STRIDE home">STRIDE.</Link>
      <p>Made for wherever you&apos;re going.</p>
      <nav aria-label="Footer">
        <Link href="/sneakers">SHOP</Link><Link href="/info/shipping">SHIPPING</Link>
        <Link href="/info/returns">RETURNS</Link><Link href="/info/contact">CONTACT</Link>
      </nav>
      <small>© 2027 STRIDE STUDIO</small>
    </footer>
  );
}
