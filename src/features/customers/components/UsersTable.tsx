import type { PlatformUser } from "@da-orbit/platform-connector";
import { Avatar, Group, Text } from "@mantine/core";
import { TextLink } from "@/components/ui/ButtonLink";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { routes } from "@/config/site";
import { PlanBadge } from "@/features/customers/components/PlanBadge";
import { formatDate, formatRelative } from "@/lib/format";
import { initialsOf } from "@/lib/initials";

export function UsersTable({ productKey, users }: { productKey: string; users: PlatformUser[] }) {
  return (
    <Table minWidth={720}>
      <THead>
        <Tr>
          <Th>User</Th>
          <Th>Plan</Th>
          <Th>Last active</Th>
          <Th>Joined</Th>
        </Tr>
      </THead>
      <TBody>
        {users.map((user) => (
          <Tr key={user.id}>
            <Td>
              <Group gap="sm" wrap="nowrap">
                <Avatar size={32} radius="xl" color="gray">
                  {initialsOf(user.name || user.email)}
                </Avatar>
                <div>
                  <TextLink href={routes.user(productKey, user.id)} size="sm" fw={500} c="var(--mantine-color-text)">
                    {user.name || user.email}
                  </TextLink>
                  <Text size="xs" c="dimmed">
                    {user.email}
                  </Text>
                </div>
              </Group>
            </Td>
            <Td>
              <PlanBadge plan={user.plan} />
            </Td>
            <Td>
              <Text size="sm" c="dimmed">
                {formatRelative(user.lastActiveAt)}
              </Text>
            </Td>
            <Td>
              <Text size="sm" c="dimmed">
                {formatDate(user.createdAt)}
              </Text>
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
