import { Group, Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/ButtonLink";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { UserAvatar } from "@/components/ui/UserAvatar";
import classes from "@/components/ui/ui.module.css";
import { UserRowActions, type UserRowLinks } from "@/features/customers/components/UserRowActions";
import type { UserActionsAllowed } from "@/features/customers/components/UserActionDialogs";
import type { QlAdminUser } from "@/features/quantalog/types";
import { formatCount, formatDate, formatRelative } from "@/lib/format";

type QuantalogUsersTableProps = {
  productKey: string;
  users: QlAdminUser[];
  selectedId?: string;
  allowed: UserActionsAllowed;
  linksFor: (user: QlAdminUser) => UserRowLinks;
};

function roleLabel(role: string) {
  return role === "super_admin" ? "Super admin" : role === "admin" ? "Admin" : "User";
}

export function QuantalogUsersTable({ productKey, users, selectedId, allowed, linksFor }: QuantalogUsersTableProps) {
  return (
    <Table minWidth={1320}>
      <THead>
        <Tr>
          <Th>Account</Th>
          <Th>Role</Th>
          <Th>Type</Th>
          <Th>Plan</Th>
          <Th>Joined</Th>
          <Th ta="right">Workspaces</Th>
          <Th ta="right">Sites</Th>
          <Th ta="right">Events</Th>
          <Th ta="right">Actions</Th>
        </Tr>
      </THead>
      <TBody>
        {users.map((user) => {
          const links = linksFor(user);
          const selected = user.id === selectedId;
          return (
            <Tr key={user.id} className={classes.selectableRow} data-selected={selected || undefined}>
              <Td>
                <Group gap="sm" wrap="nowrap">
                  <UserAvatar src={user.avatarUrl} name={user.name || user.email} size={36} />
                  <div>
                    <Group gap={6} wrap="nowrap">
                      <TextLink href={links.view} scroll={false} size="sm" fw={600} c="var(--mantine-color-text)">
                        {user.name || user.email}
                      </TextLink>
                      {user.status === "suspended" && <Badge tone="danger">Suspended</Badge>}
                    </Group>
                    <Text size="xs" c="dimmed">
                      {user.email}
                    </Text>
                  </div>
                </Group>
              </Td>
              <Td>
                <Badge tone={user.role === "user" ? "neutral" : "accent"}>{roleLabel(user.role)}</Badge>
              </Td>
              <Td>
                <Badge tone={user.audience === "internal" ? "warning" : "neutral"}>{user.audience === "internal" ? "Internal" : "External"}</Badge>
              </Td>
              <Td>
                {user.plan ? (
                  <Badge tone={user.plan.expired ? "danger" : "accent"}>
                    {user.plan.name}
                    {user.plan.expired ? " (expired)" : ""}
                  </Badge>
                ) : (
                  <Text size="sm" c="dimmed">
                    None
                  </Text>
                )}
              </Td>
              <Td>
                <Text size="sm" c="dimmed">
                  {formatDate(user.createdAt)}
                </Text>
              </Td>
              <Td ta="right" className="tabular">
                {formatCount(user.workspaceCount)}
              </Td>
              <Td ta="right" className="tabular">
                {formatCount(user.siteCount)}
              </Td>
              <Td ta="right">
                <Text size="sm" className="tabular">
                  {formatCount(user.eventCount)}
                </Text>
                {user.lastEventAt && (
                  <Text size="xs" c="dimmed">
                    {formatRelative(user.lastEventAt)}
                  </Text>
                )}
              </Td>
              <Td>
                <UserRowActions
                  productKey={productKey}
                  user={{
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    status: user.status ?? "active",
                    audience: user.audience,
                    totpEnabled: user.totpEnabled,
                    screenLockEnabled: user.screenLockEnabled,
                  }}
                  allowed={allowed}
                  links={links}
                />
              </Td>
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}
