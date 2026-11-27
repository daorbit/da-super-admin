"use client";

import { NavLink, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ICONS } from "@/components/layout/nav-icons";
import classes from "@/components/layout/shell.module.css";
import { findNavItem, type NavSection } from "@/config/navigation";

export function SidebarNav({ sections, onNavigate }: { sections: NavSection[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = findNavItem(pathname);

  return (
    <Stack gap="lg" component="nav" aria-label="Main">
      {sections.map((section) => (
        <div key={section.title}>
          <Text className={classes.sectionLabel}>{section.title}</Text>
          <Stack gap={2}>
            {section.items.map((item) => {
              const Icon = NAV_ICONS[item.icon];
              return (
                <NavLink
                  key={item.href}
                  component={Link}
                  href={item.href}
                  label={item.label}
                  active={active?.href === item.href}
                  leftSection={<Icon size={17} strokeWidth={1.8} />}
                  className={classes.navLink}
                  onClick={onNavigate}
                />
              );
            })}
          </Stack>
        </div>
      ))}
    </Stack>
  );
}
