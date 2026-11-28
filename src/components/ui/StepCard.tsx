import { Group, Stack, Text, ThemeIcon } from "@mantine/core";
import type { ReactNode } from "react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

type StepCardProps = { step: number; title: string; note?: string; actions?: ReactNode; children: ReactNode };

export function StepCard({ step, title, note, actions, children }: StepCardProps) {
  return (
    <Card>
      <CardHeader
        title={
          <Group component="span" gap="sm" wrap="nowrap">
            <ThemeIcon component="span" radius="xl" size={24} color="brand" fz="xs" fw={700} aria-hidden>
              {step}
            </ThemeIcon>
            {title}
            {note && (
              <Text span size="xs" c="dimmed" fw={400}>
                {note}
              </Text>
            )}
          </Group>
        }
        actions={actions}
      />
      <CardBody>
        <Stack gap="md">{children}</Stack>
      </CardBody>
    </Card>
  );
}
