import { Group, Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/ButtonLink";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { UserAvatar } from "@/components/ui/UserAvatar";
import type { UserActionsAllowed } from "@/features/customers/components/UserActionDialogs";
import { UserRowActions, type UserRowLinks } from "@/features/customers/components/UserRowActions";
import { pexloraCopy } from "@/features/pexlora/copy";
import { PxPlanBadge, PxRoleBadges, PxSignInBadges } from "@/features/pexlora/components/PexloraBadges";
import { PexloraRowExtras, type PexloraExtrasAllowed } from "@/features/pexlora/components/PexloraRowExtras";
import type { PxUser } from "@/features/pexlora/types";
import { formatCount, formatDate } from "@/lib/format";

type PexloraUsersTableProps = {
  productKey: string;
  users: PxUser[];
  allowed: UserActionsAllowed;
  extras: PexloraExtrasAllowed;
  linksFor: (user: PxUser) => UserRowLinks;
};

function Usage({ used, limit }: { used: number; limit: number }) {
  return (
    <Text size="sm" className="tabular" c={limit > 0 && used >= limit ? "red" : undefined}>
      {formatCount(used)}
      <Text span size="xs" c="dimmed">
        {" "}
        / {formatCount(limit)}
      </Text>
    </Text>
  );
}

function Total({ value }: { value: number }) {
  return (
    <Text size="sm" className="tabular">
      {formatCount(value)}
    </Text>
  );
}

export function PexloraUsersTable({ productKey, users, allowed, extras, linksFor }: PexloraUsersTableProps) {
  return (
    <Table minWidth={1400}>
      <THead>
        <Tr>
          <Th>Account</Th>
          <Th>Role</Th>
          <Th>Plan</Th>
          <Th>Sign-in</Th>
          <Th ta="right">Files today</Th>
          <Th ta="right">AI today</Th>
          <Th ta="right">Files total</Th>
          <Th ta="right">AI total</Th>
          <Th>Joined</Th>
          <Th ta="right">Actions</Th>
        </Tr>
      </THead>
      <TBody>
        {users.map((user) => {
          const links = linksFor(user);
          return (
            <Tr key={user.id}>
              <Td>
                <Group gap="sm" wrap="nowrap">
                  <UserAvatar src={user.avatarUrl} name={user.name || user.email} size={36} />
                  <div>
                    <Group gap={6} wrap="nowrap">
                      <TextLink href={links.view} size="sm" fw={600} c="var(--mantine-color-text)">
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
                <PxRoleBadges user={user} />
              </Td>
              <Td>
                <PxPlanBadge user={user} />
              </Td>
              <Td>
                <PxSignInBadges user={user} />
              </Td>
              <Td ta="right">
                <Usage used={user.usage.files} limit={user.limits.files} />
              </Td>
              <Td ta="right">
                <Usage used={user.usage.ai} limit={user.limits.ai} />
              </Td>
              <Td ta="right">
                <Total value={user.totals?.files ?? 0} />
              </Td>
              <Td ta="right">
                <Total value={user.totals?.ai ?? 0} />
              </Td>
              <Td>
                <Text size="sm" c="dimmed">
                  {formatDate(user.joined)}
                </Text>
              </Td>
              <Td>
                <UserRowActions
                  productKey={productKey}
                  user={{ id: user.id, email: user.email, role: user.owner ? "super_admin" : user.role, status: user.status }}
                  allowed={allowed}
                  links={links}
                  deleteDescription={pexloraCopy.deleteDescription}
                >
                  <PexloraRowExtras user={user} allowed={extras} off={!allowed.live} />
                </UserRowActions>
              </Td>
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}
