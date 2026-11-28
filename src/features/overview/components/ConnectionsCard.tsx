import { Box, Group, Text } from "@mantine/core";
import { ChevronRight } from "lucide-react";
import { IconLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProductMark } from "@/components/ui/ProductMark";
import uiClasses from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { ProductHealthBadge } from "@/features/products/components/ProductHealthBadge";
import { formatRelative } from "@/lib/format";
import type { ProductView } from "@/server/products/products.service";

function connectionNote(product: ProductView) {
  if (!product.connected) return "Not connected yet";
  const checked = product.lastHealth.at ? `checked ${formatRelative(product.lastHealth.at)}` : "never checked";
  return `Connector ${product.connectorVersion} · ${checked}`;
}

export function ConnectionsCard({ products }: { products: ProductView[] }) {
  return (
    <Card h="100%">
      <CardHeader title="Connections" description="How each product answered its last check" />
      <Box className={uiClasses.divided}>
        {products.map((product) => (
          <Group key={product.key} gap="sm" wrap="nowrap" px="md" py="sm">
            <ProductMark productKey={product.key} name={product.name} size={32} />
            <Box flex={1} miw={0}>
              <Group gap={8} wrap="nowrap">
                <Text size="sm" fw={600}>
                  {product.name}
                </Text>
                <ProductHealthBadge health={product.lastHealth} />
              </Group>
              <Text size="xs" c="dimmed" truncate>
                {connectionNote(product)}
              </Text>
            </Box>
            <IconLink href={routes.product(product.key)} label={`Open ${product.name}`} variant="subtle" color="gray">
              <ChevronRight size={16} />
            </IconLink>
          </Group>
        ))}
      </Box>
    </Card>
  );
}
