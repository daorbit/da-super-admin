import { Group, Progress, SimpleGrid, Stack, Text } from "@mantine/core";
import { RotateCcw } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import uiClasses from "@/components/ui/ui.module.css";
import { pexloraCopy } from "@/features/pexlora/copy";
import { resetPxUsageAction } from "@/features/pexlora/server/actions";
import type { PxUser } from "@/features/pexlora/types";
import { formatCount } from "@/lib/format";

function LimitTile({ label, used, limit, custom }: { label: string; used: number; limit: number; custom: boolean }) {
  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <Stack gap={10} className={uiClasses.limitTile}>
      <Group justify="space-between" wrap="nowrap">
        <Text size="sm" fw={500}>
          {label}
        </Text>
        <Text size="xs" fw={600} c="dimmed" tt="uppercase" lts="0.05em">
          {custom ? "Custom limit" : "Default limit"}
        </Text>
      </Group>
      <Text className="tabular" fz={26} fw={650} lh={1.1}>
        {formatCount(used)}{" "}
        <Text span fz="md" fw={500} c="dimmed">
          / {formatCount(limit)}
        </Text>
      </Text>
      <Progress value={percent} color={percent >= 90 ? "red" : "brand"} size="sm" radius="xl" aria-label={`${label}: ${Math.round(percent)}% used`} />
    </Stack>
  );
}

export function PexloraUsageCard({ user, canReset }: { user: PxUser; canReset: boolean }) {
  const unused = user.usage.files === 0 && user.usage.ai === 0;
  return (
    <Card>
      <CardHeader
        title={pexloraCopy.usageTitle}
        description={pexloraCopy.usageDescription}
        actions={
          canReset &&
          !unused && (
            <ConfirmActionButton
              action={resetPxUsageAction}
              values={{ userId: user.id, label: user.email }}
              label="Reset Usage"
              icon={<RotateCcw size={14} />}
              title="Reset today's usage?"
              description={pexloraCopy.usageReset(user.email)}
              confirmLabel="Reset Usage"
              size="sm"
            />
          )
        }
      />
      <CardBody>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          <LimitTile label="Files" used={user.usage.files} limit={user.limits.files} custom={user.custom.files !== null} />
          <LimitTile label="Orbit AI requests" used={user.usage.ai} limit={user.limits.ai} custom={user.custom.ai !== null} />
        </SimpleGrid>
      </CardBody>
    </Card>
  );
}
