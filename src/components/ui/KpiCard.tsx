import { Badge, Card, Group, Loader, Progress, Stack, Text, ThemeIcon, type MantineColor } from "@mantine/core";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type KpiCardProps = { label: string; value: ReactNode; icon: LucideIcon; color: MantineColor; footer?: ReactNode };

export function KpiCard({ label, value, icon: Icon, color, footer }: KpiCardProps) {
  return (
    <Card p="lg">
      <Stack gap={10}>
        <Group justify="space-between" wrap="nowrap">
          <Text size="sm" fw={500} c="dimmed">
            {label}
          </Text>
          <ThemeIcon variant="light" color={color} size={32} radius="md" aria-hidden>
            <Icon size={16} />
          </ThemeIcon>
        </Group>
        <Text className="tabular" fz={32} fw={650} lh={1.1}>
          {value}
        </Text>
        {footer}
      </Stack>
    </Card>
  );
}

export function KpiNote({ badge, color = "teal", children }: { badge?: ReactNode; color?: MantineColor; children: ReactNode }) {
  return (
    <Group gap={6} wrap="nowrap">
      {badge !== undefined && (
        <Badge color={color} variant="light" size="sm">
          {badge}
        </Badge>
      )}
      <Text size="xs" c="dimmed">
        {children}
      </Text>
    </Group>
  );
}

export function KpiMeter({ percent, color, children }: { percent: number; color: MantineColor; children: ReactNode }) {
  return (
    <Stack gap={6}>
      <Progress value={Math.min(100, Math.max(0, percent))} color={color} size="sm" radius="xl" aria-hidden />
      <Text size="xs" c="dimmed">
        {children}
      </Text>
    </Stack>
  );
}

export function KpiCardLoading({ label, icon, color }: Omit<KpiCardProps, "value" | "footer">) {
  return <KpiCard label={label} icon={icon} color={color} value={<Loader size="sm" />} />;
}
