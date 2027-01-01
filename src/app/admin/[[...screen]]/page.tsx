import { notFound } from "next/navigation";
import { adminAccess } from "@/modules/admin/services/access";
import { adminFilters } from "@/modules/admin/services/filters";
import { Editor } from "@/modules/admin/components/editor";
import { CategoriesAdmin, Dashboard, InventoryAdmin, OrderAdmin, OrdersAdmin, ProductsAdmin } from "@/modules/admin/components/screens";
import { operations } from "@/server/operations";
import { publicError } from "@/server/backend-error";

export default async function Admin({ params, searchParams }: {
  params: Promise<{ screen?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await adminAccess();
  const { screen = [] } = await params;
  const filters = adminFilters.parse(await searchParams);
  const [section, id] = screen;
  if (!section) return <Dashboard />;
  if (screen.length > 2) notFound();
  if (section === "products" && id) {
    if (id === "new") return <Editor />;
    const product = await operations.adminProduct({ slug: id }).catch(error => {
      if (publicError(error).status === 404) notFound();
      throw error;
    });
    return <Editor product={product} />;
  }
  if (section === "orders" && id) {
    const order = await operations.adminOrder({ id }).catch(error => {
      if (publicError(error).status === 404) notFound();
      throw error;
    });
    return <OrderAdmin order={order} />;
  }
  if (id) notFound();
  switch (section) {
    case "products": return <ProductsAdmin filters={filters} />;
    case "categories": return <CategoriesAdmin filters={filters} />;
    case "inventory": return <InventoryAdmin filters={filters} />;
    case "orders": return <OrdersAdmin filters={filters} />;
    default: notFound();
  }
}
