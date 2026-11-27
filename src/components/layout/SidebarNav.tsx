"use client";

import { NavLink, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ICONS } from "@/components/layout/nav-icons";
import classes from "@/components/layout/shell.module.css";
import { Badge } from "@/components/ui/Badge";
import { findNavLocation, isLinked, type NavSection } from "@/config/navigation";

export function SidebarNav({ sections, onNavigate }: { sections: NavSection[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = findNavLocation(pathname, sections)?.item;

  return (
    <Stack gap="md" component="nav" aria-label="Main">
      {sections.map((section, index) => (
        <div key={section.title}>
          {index > 0 && <Text className={classes.sectionLabel}>{section.title}</Text>}
          <Stack gap={2}>
            {section.items.map((item) => {
              const Icon = NAV_ICONS[item.icon];
              const icon = <Icon size={16} strokeWidth={1.8} />;
              if (!isLinked(item)) {
                return (
                  <NavLink
                    key={item.label}
                    component="div"
                    label={item.label}
                    leftSection={icon}
                    rightSection={<Badge>Soon</Badge>}
                    className={classes.navLink}
                    data-soon
                    aria-disabled
                  />
                );
              }
              return (
                <NavLink
                  key={item.label}
                  component={Link}
                  href={item.href}
                  label={item.label}
                  active={active?.href === item.href}
                  leftSection={icon}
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
