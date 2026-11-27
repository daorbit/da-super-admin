import { Stack } from "@mantine/core";
import type { Metadata } from "next";
import { InvitesCard } from "@/features/admins/components/InvitesCard";
import { TeamHeader } from "@/features/admins/components/TeamHeader";
import { loadTeam } from "@/features/admins/server/queries";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Pending Invites" };

export default async function InvitesPage() {
  const admin = await requirePermission("admins:read");
  const canManage = can(admin.access, "admins:manage");
  const team = await loadTeam(admin.access);

  return (
    <Stack gap="lg">
      <TeamHeader active="invites" team={team} canManage={canManage} />
      <InvitesCard invites={team.invites} canManage={canManage} productNames={team.productNames} />
    </Stack>
  );
}
