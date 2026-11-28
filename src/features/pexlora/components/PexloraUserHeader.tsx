import { Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CopyValue } from "@/components/ui/CopyValue";
import uiClasses from "@/components/ui/ui.module.css";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { PxPlanBadge, PxRoleBadges, PxSignInBadges } from "@/features/pexlora/components/PexloraBadges";
import type { PxUser } from "@/features/pexlora/types";
import { formatDate, formatRelative } from "@/lib/format";

function HeaderFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={uiClasses.figureCell}>
      <Text component="dt" size="xs" c="dimmed" mb={6}>
        {label}
      </Text>
      <Text component="dd" size="sm" fw={500} m={0}>
        {children}
      </Text>
    </div>
  );
}

type PexloraUserHeaderProps = { user: PxUser; lastActiveAt: string | null; actions?: ReactNode };

export function PexloraUserHeader({ user, lastActiveAt, actions }: PexloraUserHeaderProps) {
  const suspended = user.status === "suspended";
  return (
    <Card>
      <Group gap="lg" wrap="wrap" p="lg">
        <UserAvatar src={user.avatarUrl} name={user.name || user.email} size={72} fz="xl" />
        <Stack gap={6} miw={0} flex="1 1 280px">
          <Group gap="xs" wrap="wrap">
            <Title order={1}>{user.name || user.email}</Title>
            <Badge tone={suspended ? "danger" : "success"} dot>
              {suspended ? "Suspended" : "Active"}
            </Badge>
          </Group>
          <Group gap="xs" wrap="wrap">
            <Text size="sm" c="dimmed">
              {user.email}
            </Text>
            <Text size="sm" c="dimmed" aria-hidden>
              ·
            </Text>
            <CopyValue value={user.id} label="user ID" />
          </Group>
        </Stack>
        {actions}
      </Group>
      <SimpleGrid component="dl" cols={{ base: 2, sm: 3, md: 5 }} spacing={0} m={0} className={`${uiClasses.figureGrid} ${uiClasses.factStrip}`}>
        <HeaderFact label="Role">
          <PxRoleBadges user={user} />
        </HeaderFact>
        <HeaderFact label="Plan">
          <PxPlanBadge user={user} showEnd={false} />
        </HeaderFact>
        <HeaderFact label="Signs in with">
          <PxSignInBadges user={user} />
        </HeaderFact>
        <HeaderFact label="Joined">{formatDate(user.joined)}</HeaderFact>
        <HeaderFact label="Last active">{formatRelative(lastActiveAt)}</HeaderFact>
      </SimpleGrid>
    </Card>
  );
}
