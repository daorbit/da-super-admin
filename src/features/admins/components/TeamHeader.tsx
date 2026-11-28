import { Stack } from "@mantine/core";
import { PageTabs } from "@/components/navigation/PageTabs";
import { PageHeader } from "@/components/ui/PageHeader";
import { routes } from "@/config/site";
import { InviteAdminDialog } from "@/features/admins/components/InviteAdminDialog";
import type { TeamData } from "@/features/admins/server/queries";

export type TeamTab = "admins" | "roles" | "invites";

export function TeamHeader({ active, team, canManage }: { active: TeamTab; team: TeamData; canManage: boolean }) {
  return (
    <Stack gap="md">
      <PageHeader refreshable
        title="Team and access"
        description="Who can use this console, what each role allows, and for which products."
        actions={canManage && <InviteAdminDialog roles={team.grantableRoles} products={team.products} />}
      />
      <PageTabs
        label="Team sections"
        active={active}
        tabs={[
          { key: "admins", label: "Administrators", href: routes.admins, count: team.admins.length },
          { key: "roles", label: "Roles", href: routes.roles, count: team.roles.length },
          { key: "invites", label: "Pending invites", href: routes.invites, count: team.invites.length },
        ]}
      />
    </Stack>
  );
}
