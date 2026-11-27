"use client";

import { Loader, Menu, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { Check, ChevronsUpDown, LayoutGrid } from "lucide-react";
import classes from "@/components/layout/shell.module.css";
import type { ShellProduct } from "@/components/layout/shell-types";
import { ProductMark } from "@/components/ui/ProductMark";
import { ALL_PRODUCTS } from "@/config/scope";
import { useSelectScope } from "@/hooks/useSelectScope";

function AllProductsMark({ size }: { size: number }) {
  return (
    <ThemeIcon variant="default" size={size} radius={Math.round(size / 3.5)}>
      <LayoutGrid size={Math.round(size * 0.55)} />
    </ThemeIcon>
  );
}

export function ScopeSwitcher({ products, scopeKey }: { products: ShellProduct[]; scopeKey: string | null }) {
  const { select, pending } = useSelectScope();
  const current = products.find((product) => product.key === scopeKey) ?? null;

  return (
    <Menu position="bottom-start" width={240} offset={8}>
      <Menu.Target>
        <UnstyledButton className={classes.scopeTrigger} aria-label={`Product: ${current?.name ?? "All products"}. Change product`} disabled={pending}>
          {current ? <ProductMark productKey={current.key} name={current.name} size={26} /> : <AllProductsMark size={26} />}
          <Text size="sm" fw={600} truncate>
            {current?.name ?? "All products"}
          </Text>
          {pending ? <Loader size={13} color="gray" /> : <ChevronsUpDown size={14} className={classes.dimIcon} />}
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<AllProductsMark size={22} />} rightSection={!current && <Check size={14} />} onClick={() => select(ALL_PRODUCTS)}>
          All products
        </Menu.Item>
        <Menu.Divider />
        <Menu.Label>Products</Menu.Label>
        {products.map((product) => (
          <Menu.Item
            key={product.key}
            leftSection={<ProductMark productKey={product.key} name={product.name} size={22} />}
            rightSection={current?.key === product.key && <Check size={14} />}
            onClick={() => select(product.key)}
          >
            {product.name}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
