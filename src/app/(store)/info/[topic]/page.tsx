import Link from "next/link";
import { notFound } from "next/navigation";

const topics = new Map([
  ["shipping", ["Shipping", "Standard shipping is free in demo checkout. View your delivery address and order status in your account."]],
  ["returns", ["Returns", "Orders placed in demo checkout are simulated. Your order history shows the current status of each order."]],
  ["contact", ["Contact", "For help with an account or order, contact the operator of this STRIDE storefront. Keep your order number handy."]],
  ["terms", ["Terms", "STRIDE uses a demo checkout. Orders created here simulate a purchase."]],
]);

export default async function Info({ params }: { params: Promise<{ topic: string }> }) {
  const info = topics.get((await params).topic);
  if (!info) notFound();
  return <section className="store-section info-page"><h1 className="display">{info[0]}</h1><p>{info[1]}</p>
    <Link className="store-button secondary" href="/sneakers">CONTINUE SHOPPING</Link>
  </section>;
}
