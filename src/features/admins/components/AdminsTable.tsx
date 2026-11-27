import { Avatar, Badge as MantineBadge, Group, Text } from "@mantine/core";
import { Ban, RotateCcw, X } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge } from "@/components/ui/Badge";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import classes from "@/components/ui/ui.module.css";
import { GrantRoleDialog } from "@/features/admins/components/GrantRoleDialog";
import { changeAdminStatus, removeAdminRole } from "@/features/admins/server/actions";
import type { AdminFormOptions } from "@/features/admins/types";
import { formatRelative } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { scopeLabel } from "@/lib/scope-label";
import type { AdminListItem } from "@/server/admins/admins.service";

type AdminsTableProps = AdminFormOptions & {
  admins: AdminListItem[];
  currentAdminId: string;
  canManage: boolean;
  productNames: Record<string, string>;
};

export function AdminsTable({ admins, currentAdminId, canManage, productNames, roles, products }: AdminsTableProps) {
  return (
    <Table minWidth={860}>
      <THead>
        <Tr>
          <Th>Administrator</Th>
          <Th>Roles</Th>
          <Th>Last active</Th>
          <Th>Status</Th>
          {canManage && <Th ta="right">Actions</Th>}
        </Tr>
      </THead>
      <TBody>
        {admins.map((admin) => {
          const self = admin.id === currentAdminId;
          const editable = canManage && !self;
          return (
            <Tr key={admin.id}>
              <Td>
                <Group gap="sm" wrap="nowrap">
                  <Avatar size={32} radius="xl" color="brand" variant="light">
                    {initialsOf(admin.name)}
                  </Avatar>
                  <div>
                    <Group gap={6} wrap="nowrap">
                      <Text size="sm" fw={600}>
                        {admin.name}
                      </Text>
                      {self && <Badge>You</Badge>}
                    </Group>
                    <Text size="xs" c="dimmed">
                      {admin.email}
                    </Text>
                  </div>
                </Group>
              </Td>
              <Td>
                <Group gap={6}>
                  {admin.roles.length === 0 && (
                    <Text size="sm" c="dimmed">
                      No roles
                    </Text>
                  )}
                  {admin.roles.map((role) => (
                    <MantineBadge
                      key={role.assignmentId}
                      variant="default"
                      radius="sm"
                      size="lg"
                      fw={500}
                      className={classes.roleChip}
                      rightSection={
                        editable && (
                          <ConfirmActionButton
                            action={removeAdminRole}
                            values={{ assignmentId: role.assignmentId }}
                            label={`Remove ${role.roleName}`}
                            icon={<X size={12} />}
                            iconOnly
                            title={`Remove ${role.roleName}?`}
                            description={`${admin.name} loses this role's access immediately.`}
                            confirmLabel="Remove Role"
                            danger
                          />
                        )
                      }
                    >
                      <Text span size="xs" fw={600}>
                        {role.roleName}
                      </Text>
                      <Text span size="xs" c="dimmed" ml={6}>
                        {scopeLabel(role.products, productNames)}
                      </Text>
                    </MantineBadge>
                  ))}
                </Group>
              </Td>
              <Td>
                <Text size="sm" c="dimmed">
                  {formatRelative(admin.lastSeenAt)}
                </Text>
              </Td>
              <Td>
                <Badge tone={admin.status === "active" ? "success" : "neutral"} dot>
                  {admin.status === "active" ? "Active" : "Disabled"}
                </Badge>
              </Td>
              {canManage && (
                <Td>
                  {editable && (
                    <Group gap="xs" justify="flex-end" wrap="nowrap">
                      <GrantRoleDialog adminId={admin.id} adminName={admin.name} roles={roles} products={products} />
                      {admin.status === "active" ? (
                        <ConfirmActionButton
                          action={changeAdminStatus}
                          values={{ adminId: admin.id, status: "disabled" }}
                          label="Disable"
                          icon={<Ban size={14} />}
                          title={`Disable ${admin.name}?`}
                          description="They are signed out everywhere and can't sign in until re-enabled."
                          confirmLabel="Disable"
                          danger
                        />
                      ) : (
                        <ConfirmActionButton
                          action={changeAdminStatus}
                          values={{ adminId: admin.id, status: "active" }}
                          label="Enable"
                          icon={<RotateCcw size={14} />}
                          title={`Re-enable ${admin.name}?`}
                          description="They can sign in again with their existing password and authenticator."
                          confirmLabel="Enable"
                        />
                      )}
                    </Group>
                  )}
                </Td>
              )}
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}
