import { Text } from "@mantine/core";
import { X } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card, CardHeader } from "@/components/ui/Card";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { withdrawInvite } from "@/features/admins/server/actions";
import { formatRelative } from "@/lib/format";
import { scopeLabel } from "@/lib/scope-label";

export type InviteRow = { id: string; email: string; roleName: string; products: "*" | string[]; expiresAt: Date; createdAt: Date };

export function InvitesCard({ invites, canManage, productNames }: { invites: InviteRow[]; canManage: boolean; productNames: Record<string, string> }) {
  if (invites.length === 0) return null;
  return (
    <Card>
      <CardHeader title="Pending invites" description="Invites that have not been accepted yet." />
      <Table>
        <THead>
          <Tr>
            <Th>Email</Th>
            <Th>Role</Th>
            <Th>Expires</Th>
            {canManage && <Th ta="right">Actions</Th>}
          </Tr>
        </THead>
        <TBody>
          {invites.map((invite) => (
            <Tr key={invite.id}>
              <Td>
                <Text size="sm" fw={500}>
                  {invite.email}
                </Text>
              </Td>
              <Td>
                <Text size="sm">
                  {invite.roleName}{" "}
                  <Text span size="sm" c="dimmed">
                    · {scopeLabel(invite.products, productNames)}
                  </Text>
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
