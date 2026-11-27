import { Group, Text, ThemeIcon } from "@mantine/core";
import { Mail, X } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { withdrawInvite } from "@/features/admins/server/actions";
import { formatRelative } from "@/lib/format";
import { scopeLabel } from "@/lib/scope-label";

export type InviteRow = { id: string; email: string; roleName: string; products: "*" | string[]; expiresAt: Date; createdAt: Date };

export function InvitesCard({ invites, canManage, productNames }: { invites: InviteRow[]; canManage: boolean; productNames: Record<string, string> }) {
  if (invites.length === 0) {
    return (
      <Card>
        <EmptyState icon={Mail} title="No pending invites" description="Invites appear here until they're accepted, withdrawn or expire after 72 hours." />
      </Card>
    );
  }

  return (
    <Card>
      <Table>
        <THead>
          <Tr>
            <Th>Invited</Th>
            <Th>Role</Th>
            <Th>Link ends</Th>
            {canManage && <Th ta="right">Actions</Th>}
          </Tr>
        </THead>
        <TBody>
          {invites.map((invite) => (
            <Tr key={invite.id}>
              <Td>
                <Group gap="sm" wrap="nowrap">
                  <ThemeIcon variant="default" size={32} radius="xl">
                    <Mail size={15} />
                  </ThemeIcon>
                  <div>
                    <Text size="sm" fw={600}>
                      {invite.email}
                    </Text>
                    <Text size="xs" c="dimmed">
                      Sent {formatRelative(invite.createdAt)}
                    </Text>
                  </div>
                </Group>
              </Td>
              <Td>
                <Text size="sm" fw={500}>
                  {invite.roleName}
                </Text>
                <Text size="xs" c="dimmed">
                  {scopeLabel(invite.products, productNames)}
                </Text>
              </Td>
              <Td>
                <Text size="sm" c="dimmed">
                  {formatRelative(invite.expiresAt)}
                </Text>
              </Td>
              {canManage && (
                <Td ta="right">
                  <ConfirmActionButton
                    action={withdrawInvite}
                    values={{ inviteId: invite.id }}
                    label="Withdraw"
                    icon={<X size={14} />}
                    title={`Withdraw the invite for ${invite.email}?`}
                    description="The link stops working straight away."
                    confirmLabel="Withdraw"
                    danger
                  />
                </Td>
              )}
            </Tr>
          ))}
        </TBody>
      </Table>
    </Card>
  );
}
