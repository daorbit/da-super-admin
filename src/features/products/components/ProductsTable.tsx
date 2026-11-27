import { Group, Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/ButtonLink";
import { ProductMark } from "@/components/ui/ProductMark";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { routes } from "@/config/site";
import { ProductHealthBadge } from "@/features/products/components/ProductHealthBadge";
import { ProductStatusBadge } from "@/features/products/components/ProductStatusBadge";
import { productsCopy } from "@/features/products/copy";
import { formatRelative } from "@/lib/format";
import type { ProductView } from "@/server/products/products.service";

export function ProductsTable({ products, names }: { products: ProductView[]; names: Record<string, string> }) {
  return (
    <Table minWidth={760}>
      <THead>
        <Tr>
          <Th>Product</Th>
          <Th>Type</Th>
          <Th>Connector</Th>
          <Th>Health</Th>
          <Th>Status</Th>
        </Tr>
      </THead>
      <TBody>
        {products.map((product) => (
          <Tr key={product.key}>
            <Td>
              <Group gap="sm" wrap="nowrap">
                <ProductMark productKey={product.key} name={product.name} size={32} />
                <div>
                  <TextLink href={routes.product(product.key)} fw={600} size="sm" c="var(--mantine-color-text)">
                    {product.name}
                  </TextLink>
                  <Text size="xs" c="dimmed" lineClamp={1} maw={360}>
                    {product.description}
                  </Text>
                </div>
              </Group>
            </Td>
            <Td>
              <Text size="sm" c="dimmed">
                {product.kind === "hosted" ? `Inside ${names[product.hostProductKey] ?? product.hostProductKey}` : "Standalone"}
              </Text>
            </Td>
            <Td>{product.connected ? <Badge tone="success">{product.connectorVersion}</Badge> : <Badge>{productsCopy.notConnected}</Badge>}</Td>
            <Td>
              <Group gap={6} wrap="nowrap">
                <ProductHealthBadge health={product.lastHealth} />
                {product.lastHealth.at && (
                  <Text size="xs" c="dimmed">
                    {formatRelative(product.lastHealth.at)}
                  </Text>
                )}
              </Group>
            </Td>
            <Td>
              <ProductStatusBadge status={product.status} />
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
