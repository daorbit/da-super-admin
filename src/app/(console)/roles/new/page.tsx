import { Stack } from "@mantine/core";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { RoleEditor } from "@/features/roles/components/RoleEditor";
import { createRoleAction } from "@/features/roles/server/actions";
import { requirePermission } from "@/server/auth/current-admin";

export const metadata: Metadata = { title: "New Role" };

export default async function NewRolePage() {
  await requirePermission("admins:manage");
  return (
    <Stack gap="lg">
      <PageHeader title="New role" description="You can only include permissions you hold yourself." />
      <RoleEditor action={createRoleAction} submitLabel="Create Role" />
    </Stack>
  );
}
