import { Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { PxPlanBadge, PxRoleBadges, PxSignInBadges } from "@/features/pexlora/components/PexloraBadges";
import type { PxUser } from "@/features/pexlora/types";
import { formatDate } from "@/lib/format";

function HeaderFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap={6}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      {children}
    </Stack>
  );
}

export function PexloraUserHeader({ user, actions }: { user: PxUser; actions?: ReactNode }) {
  return (
    <Card p="lg">
      <Group justify="space-between" gap="xl" wrap="wrap">
        <Group gap="md" wrap="nowrap" miw={0}>
          <UserAvatar src={user.avatarUrl} name={user.name || user.email} size={64} fz="xl" />
          <Stack gap={2} miw={0}>
            <Group gap="xs" wrap="nowrap">
              <Title order={1} lineClamp={1}>
                {user.name || user.email}
              </Title>
              {user.status === "suspended" && <Badge tone="danger">Suspended</Badge>}
            </Group>
            <Text size="sm" c="dimmed" truncate>
              {user.email}
            </Text>
          </Stack>
        </Group>
        <Group gap="xl" wrap="wrap" align="flex-start">
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="xl" verticalSpacing="md">
            <HeaderFact label="Role">
              <PxRoleBadges user={user} />
            </HeaderFact>
            <HeaderFact label="Current plan">
              <PxPlanBadge user={user} showEnd={false} />
            </HeaderFact>
            <HeaderFact label="Joined">
              <Text size="sm">{formatDate(user.joined)}</Text>
            </HeaderFact>
            <HeaderFact label="Sign-in methods">
              <PxSignInBadges user={user} />
            </HeaderFact>
          </SimpleGrid>
          {actions}
        </Group>
      </Group>
    </Card>
  );
}
