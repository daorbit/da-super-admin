import { Group } from "@mantine/core";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function PexloraFormatChange({ from, to }: { from: string; to: string }) {
  return (
    <Group gap={6} wrap="nowrap">
      <Badge>{from}</Badge>
      {from !== to && (
        <>
          <ArrowRight size={14} aria-label="to" />
          <Badge tone="accent">{to}</Badge>
        </>
      )}
    </Group>
  );
}
