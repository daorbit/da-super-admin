"use client";

import { Button, Kbd } from "@mantine/core";
import { Spotlight, spotlight, type SpotlightActionData } from "@mantine/spotlight";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { NAV_ICONS } from "@/components/layout/nav-icons";
import classes from "@/components/layout/shell.module.css";
import type { ShellProduct } from "@/components/layout/shell-types";
import type { NavSection } from "@/config/navigation";
import { routes } from "@/config/site";

export function CommandMenu({ sections, products }: { sections: NavSection[]; products: ShellProduct[] }) {
  const router = useRouter();

  const actions = useMemo<SpotlightActionData[]>(() => {
    const ProductIcon = NAV_ICONS.products;
    return [
      ...sections.flatMap((section) =>
        section.items.map((item) => {
          const Icon = NAV_ICONS[item.icon];
          return {
            id: item.href,
            label: item.label,
            description: item.description,
            leftSection: <Icon size={18} strokeWidth={1.8} />,
            onClick: () => router.push(item.href),
          };
        }),
      ),
      ...products.map((product) => ({
        id: `product:${product.key}`,
        label: product.name,
        description: "Product",
        leftSection: <ProductIcon size={18} strokeWidth={1.8} />,
        onClick: () => router.push(routes.product(product.key)),
      })),
    ];
  }, [sections, products, router]);

  return (
    <>
      <Button
        variant="default"
        size="xs"
        h={32}
        className={classes.searchTrigger}
        leftSection={<Search size={14} />}
        rightSection={<Kbd className={classes.kbd}>Ctrl K</Kbd>}
        onClick={spotlight.open}
      >
        Search or jump to…
      </Button>
      <Spotlight
        actions={actions}
        shortcut={["mod + K"]}
        nothingFound="No matches"
        highlightQuery
        limit={12}
        searchProps={{ leftSection: <Search size={18} />, placeholder: "Pages and products" }}
      />
    </>
  );
}
