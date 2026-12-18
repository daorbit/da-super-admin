import { Group, Stack, Text } from "@mantine/core";
import type { ReactNode } from "react";
import { formatCount, formatPercent } from "@/lib/format";

export type BreakdownRow = { key: string; label: ReactNode; files: number };

const MAX_ROWS = 8;

export function PexloraFileBreakdown({ title, rows, total }: { title: string; rows: BreakdownRow[]; total: number }) {
  return (
    <Stack gap="sm">
      <Text size="sm" fw={600}>
        {title}
      </Text>
      {rows.slice(0, MAX_ROWS).map((row) => (
        <Group key={row.key} justify="space-between" wrap="nowrap" gap="sm">
          {row.label}
          <Text size="sm" c="dimmed" className="tabular">
            {formatCount(row.files)} ({formatPercent(row.files, total)})
          </Text>
        </Group>
      ))}
      {rows.length > MAX_ROWS && (
        <Text size="xs" c="dimmed">
          {formatCount(rows.length - MAX_ROWS)} more not shown
        </Text>
      )}
    </Stack>
  );
}
