"use client";

import { AppShell, AppShellMain, AppShellNavbar, AppShellSection, Box, Burger, CloseButton, Group, ScrollArea } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { ReactNode } from "react";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { BrandMark } from "@/components/layout/BrandMark";
import { ConsoleBreadcrumb } from "@/components/layout/ConsoleBreadcrumb";
import { ScopeSwitcher } from "@/components/layout/ScopeSwitcher";
import classes from "@/components/layout/shell.module.css";
import type { ShellAdmin, ShellProduct } from "@/components/layout/shell-types";
import { SidebarNav } from "@/components/layout/SidebarNav";
import type { NavSection } from "@/config/navigation";

type ConsoleShellProps = {
  admin: ShellAdmin;
  sections: NavSection[];
  products: ShellProduct[];
  scopeKey: string | null;
  children: ReactNode;
};

export function ConsoleShell({ admin, sections, products, scopeKey, children }: ConsoleShellProps) {
  const [opened, { toggle, close }] = useDisclosure(false);

  return (
    <AppShell navbar={{ width: 248, breakpoint: "sm", collapsed: { mobile: !opened } }} padding={0}>
      <AppShellNavbar className={classes.navbar} withBorder={false}>
        <AppShellSection className={classes.navTop}>
          <Group justify="space-between" wrap="nowrap" px={4} w="100%">
            <BrandMark />
            <CloseButton hiddenFrom="sm" onClick={close} aria-label="Close navigation" />
          </Group>
        </AppShellSection>
        <AppShellSection grow component={ScrollArea} type="never" px="sm" py="xs">
          <SidebarNav sections={sections} onNavigate={close} />
        </AppShellSection>
        <AppShellSection className={classes.navBottom}>
          <AccountMenu admin={admin} />
        </AppShellSection>
      </AppShellNavbar>

      <AppShellMain className={classes.main}>
        <div className={classes.panel}>
          <div className={classes.panelScroll}>
            <header className={classes.header}>
              <Group h="100%" gap="xs" wrap="nowrap" miw={0} px={{ base: "sm", md: "lg" }}>
                <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" aria-label="Open navigation" />
                {products.length > 0 && <ScopeSwitcher products={products} scopeKey={scopeKey} />}
                <ConsoleBreadcrumb sections={sections} />
              </Group>
            </header>
            <Box className={classes.content} px={{ base: "md", md: "xl" }} py={{ base: "lg", md: "xl" }}>
              {children}
            </Box>
          </div>
        </div>
      </AppShellMain>
    </AppShell>
  );
}
