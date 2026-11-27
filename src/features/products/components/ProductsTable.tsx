import { Group, Text, ThemeIcon } from "@mantine/core";
import { Boxes } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/ButtonLink";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { routes } from "@/config/site";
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
                <ThemeIcon variant="light" size={34} radius="md">
                  <Boxes size={17} />
                </ThemeIcon>
                <div>
                  <TextLink href={routes.product(product.key)} fw={500} size="sm" c="var(--mantine-color-text)">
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
              {product.lastHealth.at ? (
                <Badge tone={product.lastHealth.ok ? "success" : "danger"} dot>
                  {product.lastHealth.ok ? "Healthy" : "Problem"} · {formatRelative(product.lastHealth.at)}
                </Badge>
              ) : (
                <Text size="sm" c="dimmed">
                  Not checked
                </Text>
              )}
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
