"use client";

import { Loader, Menu, Text, UnstyledButton } from "@mantine/core";
import { Check, ChevronsUpDown } from "lucide-react";
import classes from "@/components/layout/shell.module.css";
import type { ShellProduct } from "@/components/layout/shell-types";
import { ProductMark } from "@/components/ui/ProductMark";
import { useSelectScope } from "@/hooks/useSelectScope";

export function ScopeSwitcher({ products, scopeKey }: { products: ShellProduct[]; scopeKey: string | null }) {
  const { select, pending } = useSelectScope();
  const current = products.find((product) => product.key === scopeKey) ?? products[0];
  if (!current) return null;

  return (
    <Menu position="bottom-start" width={240} offset={8}>
      <Menu.Target>
        <UnstyledButton className={classes.scopeTrigger} aria-label={`Product: ${current.name}. Change product`} disabled={pending}>
          <ProductMark productKey={current.key} name={current.name} size={26} />
          <Text size="sm" fw={600} truncate>
            {current.name}
          </Text>
          {pending ? <Loader size={13} color="gray" /> : <ChevronsUpDown size={14} className={classes.dimIcon} />}
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Products</Menu.Label>
        {products.map((product) => (
          <Menu.Item
            key={product.key}
            leftSection={<ProductMark productKey={product.key} name={product.name} size={22} />}
            rightSection={current.key === product.key && <Check size={14} />}
            onClick={() => select(product.key)}
          >
            {product.name}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
