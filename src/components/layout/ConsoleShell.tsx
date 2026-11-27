"use client";

import { AppShell, AppShellHeader, AppShellMain, AppShellNavbar, AppShellSection, Box, Burger, Group, ScrollArea } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { ReactNode } from "react";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { BrandMark } from "@/components/layout/BrandMark";
import { ColorSchemeToggle } from "@/components/layout/ColorSchemeToggle";
import { CommandMenu } from "@/components/layout/CommandMenu";
import { ProductSwitcher } from "@/components/layout/ProductSwitcher";
import classes from "@/components/layout/shell.module.css";
import type { ShellAdmin, ShellProduct } from "@/components/layout/shell-types";
import { SidebarNav } from "@/components/layout/SidebarNav";
import type { NavSection } from "@/config/navigation";

type ConsoleShellProps = {
  admin: ShellAdmin;
  sections: NavSection[];
  products: ShellProduct[];
  children: ReactNode;
};

export function ConsoleShell({ admin, sections, products, children }: ConsoleShellProps) {
  const [opened, { toggle, close }] = useDisclosure(false);

  return (
    <AppShell header={{ height: 56 }} navbar={{ width: 248, breakpoint: "sm", collapsed: { mobile: !opened } }} padding={0}>
      <AppShellHeader className={classes.header} px="md">
        <Group h="100%" justify="space-between" wrap="nowrap" gap="sm">
          <Group gap="sm" wrap="nowrap">
            <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Toggle navigation" />
            <Box hiddenFrom="sm">
              <BrandMark compact />
            </Box>
            <Box visibleFrom="sm" w={224}>
              <BrandMark />
            </Box>
            {products.length > 0 && <ProductSwitcher products={products} />}
          </Group>
          <Group flex={1} justify="center" visibleFrom="md">
            <CommandMenu sections={sections} products={products} />
          </Group>
          <Group gap="xs" wrap="nowrap">
            <ColorSchemeToggle />
            <AccountMenu admin={admin} />
          </Group>
        </Group>
      </AppShellHeader>
      <AppShellNavbar className={classes.navbar} p="sm">
        <AppShellSection grow component={ScrollArea} scrollbarSize={6}>
          <SidebarNav sections={sections} onNavigate={close} />
        </AppShellSection>
      </AppShellNavbar>
      <AppShellMain className={classes.main}>
        <Box className={classes.content} px={{ base: "md", md: "xl" }} py={{ base: "lg", md: "xl" }}>
          {children}
        </Box>
      </AppShellMain>
    </AppShell>
  );
}
