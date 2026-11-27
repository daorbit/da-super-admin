import type { PlatformWorkspace } from "@da-orbit/platform-connector";
import { Text } from "@mantine/core";
import { Plus } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { PlanBadge } from "@/features/customers/components/PlanBadge";
import { grantSiteSlotAction } from "@/features/customers/server/user-actions";
import { formatDate } from "@/lib/format";

type WorkspacesTableProps = { workspaces: PlatformWorkspace[]; productKey: string; canGrantSlots: boolean };

export function WorkspacesTable({ workspaces, productKey, canGrantSlots }: WorkspacesTableProps) {
  return (
    <Table minWidth={canGrantSlots ? 820 : 680}>
      <THead>
        <Tr>
          <Th>Workspace</Th>
          <Th>Role</Th>
          <Th>Plan</Th>
          <Th ta="right">Members</Th>
          <Th ta="right">Sites</Th>
          <Th>Created</Th>
          {canGrantSlots && <Th ta="right">Actions</Th>}
        </Tr>
      </THead>
      <TBody>
        {workspaces.map((workspace) => (
          <Tr key={workspace.id}>
            <Td>
              <Text size="sm" fw={500}>
                {workspace.name}
              </Text>
              {workspace.apps.length > 0 && (
                <Text size="xs" c="dimmed">
                  Apps: {workspace.apps.join(", ")}
                </Text>
              )}
            </Td>
            <Td>
              <Text size="sm" tt="capitalize">
                {workspace.role}
              </Text>
            </Td>
            <Td>
              <PlanBadge plan={workspace.plan} />
            </Td>
            <Td ta="right">
              <Text size="sm" className="tabular">
                {workspace.members}
              </Text>
            </Td>
            <Td ta="right">
              <Text size="sm" className="tabular">
                {workspace.sites}
              </Text>
            </Td>
            <Td>
              <Text size="sm" c="dimmed">
                {formatDate(workspace.createdAt)}
              </Text>
            </Td>
            {canGrantSlots && (
              <Td ta="right">
                <ConfirmActionButton
                  action={grantSiteSlotAction}
                  values={{ productKey, workspaceId: workspace.id, label: workspace.name }}
                  label="Add Site Slot"
                  icon={<Plus size={14} />}
                  title={`Add a site slot to ${workspace.name}?`}
                  description="The workspace can track one more site on top of its plan, at no charge."
                  confirmLabel="Add Slot"
                />
              </Td>
            )}
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
