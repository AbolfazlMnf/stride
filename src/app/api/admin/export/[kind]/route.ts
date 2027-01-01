import { requireUser } from "@/server/authorization";
import { publicError } from "@/server/backend-error";
import { adminFilters } from "@/modules/admin/services/filters";
import { inventory, orders } from "@/modules/admin/repositories/admin";

function cell(value: string | number) {
  const text = String(value);
  const safe = /^[\s\u0000-\u001f]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function GET(request: Request, context: { params: Promise<{ kind: string }> }) {
  try {
    await requireUser(true);
    const { kind } = await context.params;
    const filters = adminFilters.parse(Object.fromEntries(new URL(request.url).searchParams));
    let rows: (number | string)[][];
    if (kind === "inventory") {
      const [items] = await inventory(filters, true);
      rows = [["Product","SKU","Size","Colorway","Available"], ...items.map(row => [row.product.name,row.sku,row.size,row.colorway,row.inventory])];
    } else if (kind === "orders") {
      const [items] = await orders(filters, true);
      rows = [["Order","Customer","Date","Total minor","Currency","Status"],
        ...items.map(row => [row.id,row.shippingName,row.createdAt.toISOString(),row.totalMinor,row.currency,row.status])];
    } else return new Response(null, { status: 404 });
    return new Response(rows.map(row => row.map(cell).join(",")).join("\r\n"), { headers: {
      "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="stride-${kind}.csv"`, "Cache-Control": "no-store",
    } });
  } catch (error) {
    const { status, error: message } = publicError(error);
    return Response.json({ error: message }, { status });
  }
}
