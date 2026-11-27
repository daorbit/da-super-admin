import { Stat, StatGroup } from "@/components/ui/Stat";
import { healthLabel } from "@/features/products/components/ProductHealthBadge";
import { productsCopy } from "@/features/products/copy";
import { formatRelative } from "@/lib/format";
import type { ProductView } from "@/server/products/products.service";

export function ProductHealthStrip({ product }: { product: ProductView }) {
  const { lastHealth: health } = product;
  const live = product.plannedCapabilities.filter((capability) => product.capabilities.includes(capability)).length;

  return (
    <StatGroup label="Connection health">
      <Stat label="Connection" value={healthLabel(health)} detail={health.at ? `Checked ${formatRelative(health.at)}` : "Click Check Connection"} />
      <Stat label="Response time" value={health.latencyMs !== null ? `${health.latencyMs} ms` : "—"} detail="Last check" />
      <Stat label="Connector" value={product.connected ? product.connectorVersion : productsCopy.notConnected} detail="Version the product reports" />
      <Stat label="Capabilities" value={`${live} of ${product.plannedCapabilities.length}`} detail="Live in the connector" />
    </StatGroup>
  );
}
