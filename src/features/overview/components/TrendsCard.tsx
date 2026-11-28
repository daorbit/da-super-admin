import { Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { ChartLine } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import uiClasses from "@/components/ui/ui.module.css";

function Legend({ label, className }: { label: string; className?: string }) {
  return (
    <Group gap={6} wrap="nowrap">
      <span className={className} aria-hidden />
      <Text size="xs" c="dimmed">
        {label}
      </Text>
    </Group>
  );
}

export function TrendsCard({ days }: { days: number }) {
  return (
    <Card h="100%">
      <CardHeader
        title="Sign-ups and revenue"
        description={`Daily, last ${days} days`}
        actions={
          <Group gap="md" wrap="nowrap">
            <Legend label="Sign-ups" className={uiClasses.legendBar} />
            <Legend label="Revenue" className={uiClasses.legendLine} />
          </Group>
        }
      />
      <Stack align="center" justify="center" gap={6} px="md" ta="center" className={uiClasses.trendEmpty}>
        <ThemeIcon variant="light" color="brand" size={44} radius="xl" aria-hidden>
          <ChartLine size={22} />
        </ThemeIcon>
        <Text fw={600}>Trends start once daily snapshots run</Text>
        <Text size="sm" c="dimmed" maw={420}>
          The console will save each product&apos;s numbers once a day, and this chart fills in from then.
        </Text>
      </Stack>
    </Card>
  );
}
