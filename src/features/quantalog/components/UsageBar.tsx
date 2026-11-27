import { Group, Progress, Stack, Text } from "@mantine/core";

export function UsageBar({ label, used, limit, format }: { label: string; used: number; limit: number | null; format: (value: number) => string }) {
  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;
  const color = percent >= 90 ? "red" : percent >= 75 ? "orange" : "brand";
  return (
    <Stack gap={6}>
      <Group justify="space-between" gap="xs">
        <Text size="sm" fw={500}>
          {label}
        </Text>
        <Text size="sm" c="dimmed" className="tabular">
          {format(used)}
          {limit ? ` of ${format(limit)}` : ""}
        </Text>
      </Group>
      {limit ? <Progress value={percent} color={color} size="md" radius="xl" aria-label={`${label}: ${Math.round(percent)}% used`} /> : null}
    </Stack>
  );
}
