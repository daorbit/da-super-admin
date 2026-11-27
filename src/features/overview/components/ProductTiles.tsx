"use client";

import { Card, Group, SimpleGrid, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { Boxes, ChevronRight } from "lucide-react";
import Link from "next/link";
import classes from "@/components/ui/ui.module.css";
import { STATUS_LABELS, type ProductStatus } from "@/config/products";
import { routes } from "@/config/site";

export type ProductTile = { key: string; name: string; status: ProductStatus; connected: boolean; connectorVersion: string };

export function ProductTiles({ products }: { products: ProductTile[] }) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
      {products.map((product) => (
        <Card key={product.key}>
          <UnstyledButton component={Link} href={routes.product(product.key)} className={classes.rowLink} py="md">
            <ThemeIcon variant="light" size={34} radius="md">
              <Boxes size={17} />
            </ThemeIcon>
            <div>
              <Text size="sm" fw={600}>
                {product.name}
              </Text>
              <Text size="xs" c="dimmed">
                {STATUS_LABELS[product.status]} · {product.connected ? `Connector ${product.connectorVersion}` : "Not connected"}
              </Text>
            </div>
            <Group ml="auto">
              <ChevronRight size={16} />
            </Group>
          </UnstyledButton>
        </Card>
      ))}
    </SimpleGrid>
  );
}
