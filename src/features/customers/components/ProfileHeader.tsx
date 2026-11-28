import { Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { CopyValue } from "@/components/ui/CopyValue";
import uiClasses from "@/components/ui/ui.module.css";
import { UserAvatar } from "@/components/ui/UserAvatar";

export type ProfileFact = { label: string; value: ReactNode };

type ProfileHeaderProps = {
  user: { id: string; name: string; email: string; avatarUrl?: string | null; status: string };
  facts: ProfileFact[];
  actions?: ReactNode;
};

export function ProfileHeader({ user, facts, actions }: ProfileHeaderProps) {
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
        {actions && (
          <Group gap="xs" wrap="wrap">
            {actions}
          </Group>
        )}
      </Group>
      <SimpleGrid component="dl" cols={{ base: 2, sm: 3, md: facts.length }} spacing={0} m={0} className={`${uiClasses.figureGrid} ${uiClasses.factStrip}`}>
        {facts.map((fact) => (
          <div key={fact.label} className={uiClasses.figureCell}>
            <Text component="dt" size="xs" c="dimmed" mb={6}>
              {fact.label}
            </Text>
            <Text component="dd" size="sm" fw={500} m={0}>
              {fact.value}
            </Text>
          </div>
        ))}
      </SimpleGrid>
    </Card>
  );
}
