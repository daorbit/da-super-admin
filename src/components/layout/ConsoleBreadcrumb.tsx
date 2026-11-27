"use client";

import { Text } from "@mantine/core";
import { usePathname } from "next/navigation";
import classes from "@/components/layout/shell.module.css";
import { findNavLocation, type NavSection } from "@/config/navigation";

export function ConsoleBreadcrumb({ sections }: { sections: NavSection[] }) {
  const pathname = usePathname();
  const location = findNavLocation(pathname, sections);
  if (!location) return null;

  return (
    <>
      <span className={classes.crumbSlash} aria-hidden>
        /
      </span>
      <Text size="sm" fw={500} truncate aria-current="page">
        {location.section.scoped ? location.item.label : `${location.section.title} · ${location.item.label}`}
      </Text>
    </>
  );
}
