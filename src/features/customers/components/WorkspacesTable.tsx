import type { PlatformWorkspace } from "@da-orbit/platform-connector";
import { Text } from "@mantine/core";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { PlanBadge } from "@/features/customers/components/PlanBadge";
import { formatDate } from "@/lib/format";

export function WorkspacesTable({ workspaces }: { workspaces: PlatformWorkspace[] }) {
  return (
    <Table minWidth={680}>
      <THead>
        <Tr>
          <Th>Workspace</Th>
          <Th>Role</Th>
          <Th>Plan</Th>
          <Th ta="right">Members</Th>
          <Th ta="right">Sites</Th>
          <Th>Created</Th>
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
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
