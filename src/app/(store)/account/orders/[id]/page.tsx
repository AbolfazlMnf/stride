import { ButtonLink } from "@/components/ui/store-button";
import { money, orderDate, orderNumber } from "@/modules/storefront/format";
import { readOrder } from "@/modules/storefront/services/orders";

export default async function OrderDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await readOrder(id, "/account/orders/" + encodeURIComponent(id));
  return <section className="store-section">
    <h1 className="display">{orderNumber(order.id)}</h1><p className="intro">Order placed / {orderDate(order.createdAt)}</p>
    <div className="commerce-layout">
      <div className="white-panel order-card"><h2>Items in your order</h2>
        <ul>{order.items.map(item => <li key={item.id}><strong>{item.productName}</strong> · {item.colorway} · {item.size}
          <p>{item.quantity} × {money(item.unitPriceMinor, order.currency)}</p></li>)}</ul>
      </div>
      <div className="white-panel order-card"><h2>Order summary</h2>
        <dl><div><dt>Status</dt><dd className="order-status">{order.status.toLowerCase()}</dd></div>
          <div><dt>Total</dt><dd>{money(order.totalMinor, order.currency)}</dd></div></dl>
        <h3>Shipping address</h3>
        <address>{order.shippingName}<br />{order.shippingLine1}{order.shippingLine2 && <><br />{order.shippingLine2}</>}
          <br />{[order.shippingCity, order.shippingRegion, order.shippingPostcode].filter(Boolean).join(", ")}<br />{order.shippingCountry}</address>
      </div>
    </div>
    <div className="pagination"><ButtonLink href="/account/orders" className="secondary">ORDER HISTORY</ButtonLink></div>
  </section>;
}
