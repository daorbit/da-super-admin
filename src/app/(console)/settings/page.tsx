import { Stack } from "@mantine/core";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ChangePasswordForm } from "@/features/settings/components/ChangePasswordForm";
import { SessionsCard } from "@/features/settings/components/SessionsCard";
import { requireCurrentAdmin } from "@/server/auth/current-admin";
import { listLiveSessions } from "@/server/auth/sessions";

export const metadata: Metadata = { title: "Security" };

export default async function SettingsPage() {
  const admin = await requireCurrentAdmin();
  const sessions = await listLiveSessions(admin.id);

  return (
    <Stack gap="lg">
      <PageHeader title="Security" description={`Signed in as ${admin.email}. Two-factor authentication is always on.`} />
      <SessionsCard
        sessions={sessions.map((session) => ({
          id: String(session._id),
          current: session.jti === admin.jti,
          ip: session.ip ?? "",
          userAgent: session.userAgent ?? "",
          lastSeenAt: session.lastSeenAt,
          createdAt: session.createdAt,
        }))}
      />
      <ChangePasswordForm />
    </Stack>
  );
}
