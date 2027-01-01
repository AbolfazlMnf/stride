import { ButtonLink } from "@/components/ui/store-button";
import { StatePanel } from "@/modules/storefront/components/panels";
import { orderNumber } from "@/modules/storefront/format";
import { readOrder } from "@/modules/storefront/services/orders";

export default async function Confirmation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await readOrder(id, "/checkout/confirmation/" + encodeURIComponent(id));
  return <StatePanel eyebrow="ORDER CONFIRMED" title="YOU’RE IN STRIDE." description={`Order ${orderNumber(order.id)} confirmed.`}
    href={"/account/orders/" + order.id} label="VIEW ORDER →">
    <ButtonLink className="secondary" href="/sneakers">CONTINUE SHOPPING</ButtonLink>
  </StatePanel>;
}
