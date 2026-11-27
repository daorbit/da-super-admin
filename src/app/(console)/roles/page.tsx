import { Stack } from "@mantine/core";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { PageHeader } from "@/components/ui/PageHeader";
import { routes } from "@/config/site";
import { RolesList } from "@/features/roles/components/RolesList";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";
import { listRoles } from "@/server/roles/roles.service";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  const admin = await requirePermission("admins:read");
  const roles = await listRoles();

  return (
    <Stack gap="lg">
      <PageHeader
        title="Roles"
        description="Each role is a set of permissions. Product scope is set per person when a role is granted."
        actions={
          can(admin.access, "admins:manage") && (
            <ButtonLink href={routes.newRole} leftSection={<Plus size={16} />}>
              New Role
            </ButtonLink>
          )
        }
      />
      <RolesList
        roles={roles.map((role) => ({
          id: role.id,
          name: role.name,
          description: role.description,
          system: role.system,
          permissionCount: role.permissions.length,
          assignedCount: role.assignedCount,
        }))}
      />
    </Stack>
  );
}
