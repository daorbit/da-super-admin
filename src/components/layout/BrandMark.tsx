import { Group, Text, ThemeIcon } from "@mantine/core";
import { Orbit } from "lucide-react";
import classes from "@/components/layout/shell.module.css";
import { site } from "@/config/site";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Group gap={10} wrap="nowrap">
      <ThemeIcon className={classes.brandMark} size={28} radius="md">
        <Orbit size={16} />
      </ThemeIcon>
      {!compact && (
        <Text fw={600} size="sm">
          {site.name}
        </Text>
      )}
    </Group>
  );
}
