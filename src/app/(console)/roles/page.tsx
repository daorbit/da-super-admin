import { Grid, GridCol, Stack } from "@mantine/core";
import { Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { routes } from "@/config/site";
import { TeamHeader } from "@/features/admins/components/TeamHeader";
import { loadTeam } from "@/features/admins/server/queries";
import { PermissionMatrix } from "@/features/roles/components/PermissionMatrix";
import { RolesList } from "@/features/roles/components/RolesList";
import { param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("admins:read");
  const canManage = can(admin.access, "admins:manage");
  const [team, params] = await Promise.all([loadTeam(admin.access), searchParams]);
  const selected = team.roles.find((role) => role.id === param(params, "role")) ?? team.roles[0];

  return (
    <Stack gap="lg">
      <TeamHeader active="roles" team={team} canManage={canManage} />
      <Grid gap="lg">
        <GridCol span={{ base: 12, md: 4 }}>
          <Stack gap="xs">
            <RolesList
              activeId={selected?.id}
              roles={team.roles.map((role) => ({
                id: role.id,
                name: role.name,
                description: role.description,
                system: role.system,
                permissionCount: role.permissions.length,
                assignedCount: role.assignedCount,
              }))}
            />
            {canManage && (
              <ButtonLink href={routes.newRole} variant="default" leftSection={<Plus size={15} />} fullWidth>
                Create Custom Role
              </ButtonLink>
            )}
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, md: 8 }}>
          {selected && (
            <Card>
              <CardHeader
                title={selected.name}
                description={`${selected.assignedCount} ${selected.assignedCount === 1 ? "person has" : "people have"} this role · ${
                  selected.system ? "System roles can't be edited" : "Custom role"
                }`}
                actions={
                  canManage &&
                  !selected.system && (
                    <ButtonLink href={routes.role(selected.id)} variant="default" size="xs" leftSection={<Pencil size={13} />}>
                      Edit Role
                    </ButtonLink>
                  )
                }
              />
              <PermissionMatrix selected={selected.permissions} readOnly />
            </Card>
          )}
        </GridCol>
      </Grid>
    </Stack>
  );
}
