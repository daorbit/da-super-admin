"use client";

import { Button, Menu } from "@mantine/core";
import { Check, ChevronsUpDown, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import type { ShellProduct } from "@/components/layout/shell-types";
import { StatusDot } from "@/components/ui/Badge";
import { routes } from "@/config/site";
import { productStatusTone } from "@/features/products/status";

export function ProductSwitcher({ products }: { products: ShellProduct[] }) {
  const segments = useSelectedLayoutSegments();
  const currentKey = segments[0] === "products" ? segments[1] : undefined;
  const current = products.find((product) => product.key === currentKey);

  return (
    <Menu position="bottom-start" width={240}>
      <Menu.Target>
        <Button
          variant="default"
          size="xs"
          h={32}
          leftSection={current ? <StatusDot tone={productStatusTone(current.status)} /> : <LayoutGrid size={14} />}
          rightSection={<ChevronsUpDown size={14} />}
        >
          {current?.name ?? "All products"}
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item component={Link} href={routes.products} leftSection={<LayoutGrid size={14} />} rightSection={!current && <Check size={14} />}>
          All products
        </Menu.Item>
        <Menu.Divider />
        <Menu.Label>Products</Menu.Label>
        {products.map((product) => (
          <Menu.Item
            key={product.key}
            component={Link}
            href={routes.product(product.key)}
            leftSection={<StatusDot tone={productStatusTone(product.status)} />}
            rightSection={current?.key === product.key && <Check size={14} />}
          >
            {product.name}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
