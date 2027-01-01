import Link from "next/link";
import { ButtonLink } from "@/components/ui/store-button";
import { Field } from "@/modules/storefront/components/field";
import { StoreForm } from "@/modules/storefront/components/form";
import { money, orderNumber } from "@/modules/storefront/format";
import { adminMutation } from "@/app/actions/admin";
import { operations } from "@/server/operations";
import { transitions } from "@/modules/commerce/services/orders";
import { categories, dashboard, inventory, orders, products, type Filters } from "../repositories/admin";
import { Heading, Pagination, Status, Table, Toolbar } from "./shared";

function orderLink(id: string) {
  return <Link href={"/admin/orders/" + id}>{orderNumber(id)}</Link>;
}

export async function Dashboard() {
  const { stats, recent, revenue, days } = await dashboard();
  const net = stats.revenueByCurrency.map(item => money(item._sum?.totalMinor ?? 0, item.currency, true));
  const count = (row?: { _count?: true | { _all?: number } }) => typeof row?._count === "object" ? row._count._all ?? 0 : 0;
  const metrics = [
    ["NET REVENUE", net.length ? net.join(" / ") : money(0, "USD", true), "Paid and fulfilled"],
    ["ORDERS", stats.ordersByStatus.reduce((sum, row) => sum + count(row), 0), "All statuses"],
    ["PRODUCTS", stats.products.reduce((sum, row) => sum + count(row), 0), `${count(stats.products.find(row => row.status === "DRAFT"))} drafts`],
    ["LOW STOCK", stats.lowStock, stats.lowStock ? "Action needed" : "Stock healthy"],
  ];
  const currencies = [...new Set(revenue.map(row => row.currency))];
  const chartCurrencies = currencies.length ? currencies : ["USD"];
  return <><Heading title="Dashboard" description="Track performance and manage the store." />
    <div className="admin-metrics">{metrics.map(([label, value, note]) => <article className="white-panel" key={label}>
      <p className="eyebrow">{label}</p><strong>{value}</strong><small>{note}</small></article>)}</div>
    <section className="white-panel admin-chart"><h2>Revenue overview</h2>
      {chartCurrencies.map(currency => {
        const values = days.map(day => Number(revenue.find(row => row.currency === currency && row.day === day.toISOString().slice(0, 10))?.minor ?? 0));
        const peak = Math.max(1, ...values);
        return <div key={currency}><p className="muted">Last 7 days / {currency}</p><ol className="admin-bars">
          {days.map((day, index) => <li key={day.toISOString()} title={money(values[index], currency)}>
            <span className="sr-only">{day.toISOString().slice(0, 10)}: {money(values[index], currency)}</span>
            <div aria-hidden="true"><i style={{ height: (values[index] / peak * 100) + "%" }} /></div>
            <small aria-hidden="true">{new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(day).charAt(0)}</small>
          </li>)}</ol></div>;
      })}
    </section>
    <h2 className="admin-section-title">Recent orders</h2>
    <Table columns={["Order","Customer","Total","Status"]} rows={recent.map(row => ({
      key: row.id, cells: [orderLink(row.id), row.shippingName, money(row.totalMinor, row.currency, true), <Status key="status" label={row.status} />],
    }))} />
  </>;
}

export async function ProductsAdmin({ filters }: { filters: Filters }) {
  const [rows, total] = await products(filters);
  return <><Heading title="Products" description="Manage your product catalog." />
    <Toolbar section="products" filters={filters} statuses={["ACTIVE","DRAFT","ARCHIVED"]}>
      <ButtonLink href="/admin/products/new">+ ADD PRODUCT</ButtonLink></Toolbar>
    <Table columns={["Product","SKU","Category","Price","Stock","Status"]} rows={rows.map(row => {
      const stock = row.variants.reduce((sum, item) => sum + item.inventory, 0);
      return { key: row.id, cells: [<Link key="product" href={"/admin/products/" + row.slug}>{row.name}</Link>,
        row.variants.map(item => item.sku).join(", ") || "—", row.category.name,
        row.variants.length ? money(Math.min(...row.variants.map(item => item.priceMinor)), row.currency) : "—",
        stock, <Status key="status" label={row.status === "ACTIVE" && stock <= 5 ? "Low stock" : row.status} />] };
    })} />
    <Pagination section="products" filters={filters} total={total} />
  </>;
}

function CategoryFields({ row }: { row?: { name: string; slug: string; description: string | null } }) {
  return <><Field label="CATEGORY NAME" name="name" defaultValue={row?.name} required maxLength={120} />
    <Field label="SLUG" name="slug" defaultValue={row?.slug} required maxLength={100} />
    <Field label="DESCRIPTION" name="description" defaultValue={row?.description ?? ""} maxLength={1000} /></>;
}

export async function CategoriesAdmin({ filters }: { filters: Filters }) {
  const [rows, total] = await categories(filters);
  return <><Heading title="Categories" description="Organize your collections." />
    <Toolbar section="categories" filters={filters} statuses={["ACTIVE","DRAFT"]}>
      <details className="admin-add"><summary className="store-button">+ ADD CATEGORY</summary>
        <StoreForm className="fields white-panel" action={adminMutation.bind(null, "createCategory", null)} label="SAVE CATEGORY"><CategoryFields /></StoreForm>
      </details>
    </Toolbar>
    <Table columns={["Category","Products","Status"]} rows={rows.map(row => ({ key: row.id, cells: [
      <details key="category"><summary>{row.name}</summary>
        <StoreForm className="fields" action={adminMutation.bind(null, "updateCategory", row.id)} label="SAVE CATEGORY"><CategoryFields row={row} /></StoreForm>
        {row._count.products === 0 && <details><summary>Delete category</summary>
          <StoreForm action={adminMutation.bind(null, "deleteCategory", row.id)} label="CONFIRM DELETE" variant="secondary" /></details>}
      </details>,
      row._count.products, <Status key="status" label={row.products.length ? "Active" : "Draft"} />,
    ] }))} />
    <Pagination section="categories" filters={filters} total={total} />
  </>;
}

export async function InventoryAdmin({ filters }: { filters: Filters }) {
  const [rows, total] = await inventory(filters);
  return <><Heading title="Inventory" description="Track stock across sizes and SKUs." />
    <Toolbar section="inventory" filters={filters} statuses={["LOW STOCK","IN STOCK"]}>
      <a className="store-button" href={"/api/admin/export/inventory?" + new URLSearchParams({ q: filters.q, status: filters.status })}>EXPORT STOCK</a>
    </Toolbar>
    <Table columns={["Product","SKU","Size","Available","Status"]} rows={rows.map(row => ({ key: row.id,
      cells: [<Link key="product" href={"/admin/products/" + row.product.slug}>{row.product.name}</Link>, row.sku, row.size, row.inventory,
        <Status key="status" label={row.inventory === 0 ? "Out of stock" : row.inventory <= 5 ? "Low stock" : "In stock"} />],
    }))} />
    {!!rows.length && <details className="admin-adjust"><summary className="store-button secondary">ADJUST INVENTORY</summary>
      <div className="white-panel fields">{rows.map(row => <details key={row.id}><summary>{row.product.name} / {row.sku}</summary>
        <StoreForm action={adminMutation.bind(null, "inventory", row.id)} className="fields" label="SAVE STOCK">
          <input type="hidden" name="expected" value={row.inventory} />
          <Field label="AVAILABLE" name="inventory" type="number" defaultValue={row.inventory} min={0} max={1000000} required />
        </StoreForm></details>)}</div></details>}
    <Pagination section="inventory" filters={filters} total={total} />
  </>;
}

export async function OrdersAdmin({ filters }: { filters: Filters }) {
  const [rows, total] = await orders(filters);
  return <><Heading title="Orders" description="Manage fulfillment and customer orders." />
    <Toolbar section="orders" filters={filters} statuses={["PENDING","PAID","SHIPPED","DELIVERED","CANCELLED","REFUNDED"]}>
      <a className="store-button" href={"/api/admin/export/orders?" + new URLSearchParams({ q: filters.q, status: filters.status })}>EXPORT ORDERS</a>
    </Toolbar>
    <Table columns={["Order","Customer","Date","Total","Status"]} rows={rows.map(row => ({ key: row.id,
      cells: [orderLink(row.id), row.shippingName, new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(row.createdAt),
        money(row.totalMinor, row.currency, true), <Status key="status" label={row.status} />],
    }))} />
    <Pagination section="orders" filters={filters} total={total} />
  </>;
}

export function OrderAdmin({ order }: { order: Awaited<ReturnType<typeof operations.adminOrder>> }) {
  return <><Heading title={orderNumber(order.id)} description="Review shipment and update order status." />
    <div className="admin-editor-supplement">
      <section className="white-panel fields"><h2>Order items</h2>
        <Table columns={["Product","SKU","Quantity","Unit price"]} rows={order.items.map(item => ({
          key: item.id, cells: [item.productName, item.sku, item.quantity, money(item.unitPriceMinor, order.currency)],
        }))} />
        <p>Total {money(order.totalMinor, order.currency)}</p>
      </section>
      <section className="white-panel fields"><h2>Shipping &amp; status</h2>
        <address>{order.shippingName}<br />{order.shippingLine1}{order.shippingLine2 && <><br />{order.shippingLine2}</>}
          <br />{[order.shippingCity, order.shippingRegion, order.shippingPostcode, order.shippingCountry].filter(Boolean).join(", ")}</address>
        <Status label={order.status} />
        {!!transitions[order.status].length && <StoreForm className="fields" action={adminMutation.bind(null, "updateOrder", order.id)} label="UPDATE STATUS">
          <label className="store-field"><span>NEXT STATUS</span><select name="status" required defaultValue="">
            <option value="" disabled>Select status</option>{transitions[order.status].map(status => <option key={status}>{status}</option>)}
          </select></label>
        </StoreForm>}
      </section>
    </div>
  </>;
}
