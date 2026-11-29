import { Group, Stack, Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { catalogCopy } from "@/features/catalog/copy";
import { formatDateTime } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import type { PlanHistoryEntry } from "@/server/catalog/catalog.types";

export function PlanVersionList({ history }: { history: PlanHistoryEntry[] }) {
  return (
    <Stack gap={6}>
      <Text size="xs" fw={600} c="dimmed" tt="uppercase">
        {catalogCopy.history}
      </Text>
      {history.map((entry) => (
        <Group key={entry.version} justify="space-between" gap="sm" wrap="nowrap">
          <Group gap="xs" wrap="nowrap">
            <Badge tone="neutral">{catalogCopy.version(entry.version)}</Badge>
            <Text size="sm" className="tabular">
              {formatMoney(entry.prices.INR, "INR")} · {formatMoney(entry.prices.USD, "USD")}
            </Text>
          </Group>
          <Text size="xs" c="dimmed" ta="right" truncate="end">
            {catalogCopy.sources[entry.source]} · {entry.publishedBy || "system"} · {formatDateTime(entry.createdAt)}
          </Text>
        </Group>
      ))}
    </Stack>
  );
}
