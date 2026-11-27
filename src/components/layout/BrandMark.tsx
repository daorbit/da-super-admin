import { Group, Text } from "@mantine/core";
import Image from "next/image";
import classes from "@/components/layout/shell.module.css";
import { Badge } from "@/components/ui/Badge";
import { site } from "@/config/site";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Group gap={10} wrap="nowrap">
      <Image src={site.logo} alt={compact ? site.name : ""} width={28} height={28} priority className={classes.logo} />
      {!compact && (
        <Group gap={8} wrap="nowrap">
          <Text fw={600} size="md" lh={1}>
            {site.brand}
          </Text>
          <Badge>{site.shortName}</Badge>
        </Group>
      )}
    </Group>
  );
}
