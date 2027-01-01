import { StatePanel } from "@/modules/storefront/components/panels";

export default function NotFound() {
  return <StatePanel eyebrow="STRIDE / 404" title="OFF THE TRACK." description="This page couldn’t be found."
    href="/sneakers" label="EXPLORE SNEAKERS →" />;
}
