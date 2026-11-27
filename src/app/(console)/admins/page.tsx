import { Stack } from "@mantine/core";
import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { AdminsTable } from "@/features/admins/components/AdminsTable";
import { TeamHeader } from "@/features/admins/components/TeamHeader";
import { loadTeam } from "@/features/admins/server/queries";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Administrators" };

export default async function AdminsPage() {
  const admin = await requirePermission("admins:read");
  const canManage = can(admin.access, "admins:manage");
  const team = await loadTeam(admin.access);

  return (
    <Stack gap="lg">
      <TeamHeader active="admins" team={team} canManage={canManage} />
      <Card>
        <AdminsTable
          admins={team.admins}
          currentAdminId={admin.id}
          canManage={canManage}
          productNames={team.productNames}
          roles={team.grantableRoles}
          products={team.products}
        />
      </Card>
    </Stack>
  );
}
