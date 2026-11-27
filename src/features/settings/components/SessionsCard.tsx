import { Box, Group, Text, ThemeIcon } from "@mantine/core";
import { LogOut, Monitor } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";
import { signOutDevice } from "@/features/auth/server/account-actions";
import { describeUserAgent, formatRelative } from "@/lib/format";

export type SessionRow = { id: string; current: boolean; ip: string; userAgent: string; lastSeenAt: Date; createdAt: Date };

export function SessionsCard({ sessions }: { sessions: SessionRow[] }) {
  return (
    <Card>
      <CardHeader title="Signed-in devices" description="Sessions end after 30 minutes without activity, or 12 hours at most." />
      <Box className={classes.divided}>
        {sessions.map((session) => (
          <Group key={session.id} gap="md" px="md" py="sm" wrap="nowrap">
            <ThemeIcon variant="light" color={session.current ? "brand" : "gray"} size={36} radius="md">
              <Monitor size={17} />
            </ThemeIcon>
            <Box flex={1} miw={0}>
              <Group gap="xs">
                <Text size="sm" fw={500}>
                  {describeUserAgent(session.userAgent)}
                </Text>
                {session.current && <Badge tone="accent">This device</Badge>}
              </Group>
              <Text size="xs" c="dimmed">
                {[session.ip || "Unknown IP", `active ${formatRelative(session.lastSeenAt)}`, `signed in ${formatRelative(session.createdAt)}`].join(" · ")}
              </Text>
            </Box>
            {!session.current && (
              <ConfirmActionButton
                action={signOutDevice}
                values={{ sessionId: session.id }}
                label="Sign Out"
                icon={<LogOut size={14} />}
                title="Sign out this device?"
                description="It will need your password and authenticator to sign in again."
                confirmLabel="Sign Out"
                danger
              />
            )}
          </Group>
        ))}
      </Box>
    </Card>
  );
}
