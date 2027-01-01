import { operations } from "@/server/operations";
import { readProfile } from "@/modules/accounts/repositories/accounts";
import { ButtonLink } from "@/components/ui/store-button";
import { AccountPanel } from "@/modules/storefront/components/panels";
import { money, orderDate, orderNumber } from "@/modules/storefront/format";
import { customerSession } from "@/modules/storefront/services/session";
import type { Query } from "@/modules/storefront/services/catalog";

export default async function Orders({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await customerSession("/account/orders");
  const query = await searchParams;
  const page = typeof query.page === "string" && /^[1-9]\d{0,2}$/.test(query.page) ? Number(query.page) : 1;
  const [profile, orders] = await Promise.all([readProfile(user.id), operations.orders({ page, pageSize: 12 })]);
  return <AccountPanel title="ORDER HISTORY" name={profile.name} tab="orders">
    {!orders.items.length && <p className="white-panel">No orders on this page.</p>}
    {orders.items.map(order => <article className="white-panel order-card" key={order.id}>
      <h2>{orderNumber(order.id)}</h2>
      <p className="muted">Order placed / {orderDate(order.createdAt)}</p>
      <dl><div><dt>Status</dt><dd className="order-status">{order.status.toLowerCase()}</dd></div>
        <div><dt>Total</dt><dd>{money(order.totalMinor, order.currency)}</dd></div></dl>
      <ButtonLink className="secondary" href={"/account/orders/" + order.id}>VIEW ORDER →</ButtonLink>
    </article>)}
    <nav className="pagination" aria-label="Order pages">
      {page > 1 && <ButtonLink className="secondary" href={"/account/orders?page=" + (page - 1)}>PREVIOUS</ButtonLink>}
      {page * orders.pageSize < orders.total && <ButtonLink className="secondary" href={"/account/orders?page=" + (page + 1)}>MORE</ButtonLink>}
    </nav>
  </AccountPanel>;
}
