import { Grid, GridCol, Stack } from "@mantine/core";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { SESSION_IDLE_MINUTES, SESSION_MAX_HOURS } from "@/config/site";
import { ChangePasswordForm } from "@/features/settings/components/ChangePasswordForm";
import { SessionsCard } from "@/features/settings/components/SessionsCard";
import { TwoStepCard } from "@/features/settings/components/TwoStepCard";
import { requireCurrentAdmin } from "@/server/auth/current-admin";
import { listLiveSessions } from "@/server/auth/sessions";

export const metadata: Metadata = { title: "Security" };

export default async function SettingsPage() {
  const admin = await requireCurrentAdmin();
  const sessions = await listLiveSessions(admin.id);

  return (
    <Stack gap="lg">
      <PageHeader refreshable title="Security" description={`Signed in as ${admin.email}.`} />
      <StatGroup label="Account security">
        <Stat label="Two-step sign-in" value="On" detail="Required for every administrator" />
        <Stat label="Signed-in devices" value={sessions.length} detail="Including this one" />
        <Stat label="Idle sign-out" value={`${SESSION_IDLE_MINUTES} min`} detail={`Every session ends after ${SESSION_MAX_HOURS} hours`} />
      </StatGroup>
      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 7 }}>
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
        </GridCol>
        <GridCol span={{ base: 12, lg: 5 }}>
          <Stack gap="lg">
            <TwoStepCard />
            <ChangePasswordForm />
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
