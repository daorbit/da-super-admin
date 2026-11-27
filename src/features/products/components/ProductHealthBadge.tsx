import { Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import type { ProductView } from "@/server/products/products.service";

export function healthLabel(health: ProductView["lastHealth"]) {
  if (!health.at) return "Not checked";
  return health.ok ? "Healthy" : "Problem";
}

export function ProductHealthBadge({ health }: { health: ProductView["lastHealth"] }) {
  if (!health.at) {
    return (
      <Text size="sm" c="dimmed">
        Not checked
      </Text>
    );
  }
  return (
    <Badge tone={health.ok ? "success" : "danger"} dot>
      {healthLabel(health)}
    </Badge>
  );
}
