import type { PlatformUser } from "@da-orbit/platform-connector";
import { Group, Text } from "@mantine/core";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/ButtonLink";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { UserAvatar } from "@/components/ui/UserAvatar";
import classes from "@/components/ui/ui.module.css";
import { PlanBadge } from "@/features/customers/components/PlanBadge";
import { formatDate, formatRelative } from "@/lib/format";

type UsersTableProps = {
  users: PlatformUser[];
  hrefFor: (user: PlatformUser) => string;
  selectedId?: string;
  renderActions?: (user: PlatformUser) => ReactNode;
};

export function UsersTable({ users, hrefFor, selectedId, renderActions }: UsersTableProps) {
  return (
    <Table minWidth={renderActions ? 1180 : 680}>
      <THead>
        <Tr>
          <Th>Person</Th>
          <Th>Plan</Th>
          <Th>Last active</Th>
          <Th>Joined</Th>
          {renderActions && <Th ta="right">Actions</Th>}
        </Tr>
      </THead>
      <TBody>
        {users.map((user) => {
          const selected = user.id === selectedId;
          return (
            <Tr key={user.id} className={classes.selectableRow} data-selected={selected || undefined}>
              <Td>
                <Group gap="sm" wrap="nowrap">
                  <UserAvatar src={user.avatarUrl} name={user.name || user.email} size={32} />
                  <div>
                    <Group gap={6} wrap="nowrap">
                      <TextLink href={hrefFor(user)} scroll={false} size="sm" fw={600} c="var(--mantine-color-text)" aria-current={selected ? "true" : undefined}>
                        {user.name || user.email}
                      </TextLink>
                      {user.role !== "user" && <Badge tone="accent">{user.role === "super_admin" ? "Super admin" : "Admin"}</Badge>}
                      {user.status === "suspended" && <Badge tone="danger">Suspended</Badge>}
                    </Group>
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
              {renderActions && <Td>{renderActions(user)}</Td>}
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}
