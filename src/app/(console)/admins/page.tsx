import { Stack } from "@mantine/core";
import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { AdminsTable } from "@/features/admins/components/AdminsTable";
import { InviteAdminDialog } from "@/features/admins/components/InviteAdminDialog";
import { InvitesCard } from "@/features/admins/components/InvitesCard";
import { loadAdminsPage } from "@/features/admins/server/queries";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Administrators" };

export default async function AdminsPage() {
  const admin = await requirePermission("admins:read");
  const canManage = can(admin.access, "admins:manage");
  const data = await loadAdminsPage(admin.access);
  const options = { roles: data.grantableRoles, products: data.products };

  return (
    <Stack gap="lg">
      <PageHeader
        title="Administrators"
        description="People who can sign in to this console, and what they can do."
        actions={canManage && <InviteAdminDialog {...options} />}
      />
      <InvitesCard invites={data.invites} canManage={canManage} productNames={data.productNames} />
      <Card>
        <AdminsTable admins={data.admins} currentAdminId={admin.id} canManage={canManage} productNames={data.productNames} {...options} />
      </Card>
    </Stack>
  );
}
