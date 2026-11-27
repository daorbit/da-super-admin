import { Group, Stack } from "@mantine/core";
import { Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PermissionMatrix } from "@/features/roles/components/PermissionMatrix";
import { RoleEditor } from "@/features/roles/components/RoleEditor";
import { deleteRoleAction, updateRoleAction } from "@/features/roles/server/actions";
import { objectIdField } from "@/lib/validation";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";
import { getRole } from "@/server/roles/roles.service";

export const metadata: Metadata = { title: "Role" };

export default async function RolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await requirePermission("admins:read");
  if (!objectIdField.safeParse(id).success) notFound();
  const role = await getRole(id);
  if (!role) notFound();

  const editable = !role.system && can(admin.access, "admins:manage");

  return (
    <Stack gap="lg">
      <PageHeader
        title={role.name}
        description={
          <Group gap="xs">
            {role.system && <Badge>System role</Badge>}
            {role.assignedCount} {role.assignedCount === 1 ? "person has" : "people have"} this role
          </Group>
        }
        actions={
          editable &&
          role.assignedCount === 0 && (
            <ConfirmActionButton
              action={deleteRoleAction}
              values={{ roleId: role.id }}
              label="Delete Role"
              icon={<Trash2 size={14} />}
              size="sm"
              title={`Delete ${role.name}?`}
              description="This can't be undone."
              confirmLabel="Delete"
              danger
            />
          )
        }
      />
      {editable ? (
        <RoleEditor
          action={updateRoleAction.bind(null, role.id)}
          initial={{ name: role.name, description: role.description, permissions: role.permissions }}
          submitLabel="Save Changes"
        />
      ) : (
        <Card>
          <CardHeader title="Permissions" description={role.description} />
          <PermissionMatrix selected={role.permissions} readOnly />
        </Card>
      )}
    </Stack>
  );
}
