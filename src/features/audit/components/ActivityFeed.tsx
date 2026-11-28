import { Avatar, Badge, Box, Group, Text } from "@mantine/core";
import { TONE_COLORS, type BadgeTone } from "@/components/ui/Badge";
import uiClasses from "@/components/ui/ui.module.css";
import type { ActivityGroup } from "@/features/audit/group-activity";
import { formatDateTime, formatRelative } from "@/lib/format";
import { initialsOf } from "@/lib/initials";
import { auditActionLabel } from "@/server/audit/actions";
import type { AuditRow } from "@/server/audit/queries";

const OUTCOMES: Record<Exclude<AuditRow["outcome"], "ok">, { label: string; tone: BadgeTone }> = {
  denied: { label: "Refused", tone: "warning" },
  failed: { label: "Failed", tone: "danger" },
};

function actorName(row: AuditRow, selfId: string) {
  if (row.actor.type === "system") return "System";
  if (row.actor.id === selfId) return "You";
  return row.actor.email || "Someone";
}

type ActivityFeedProps = { groups: ActivityGroup[]; selfId: string; productNames: Record<string, string> };

export function ActivityFeed({ groups, selfId, productNames }: ActivityFeedProps) {
  return (
    <Box component="ol" className={`${uiClasses.divided} ${uiClasses.plainList}`} m={0} p={0} aria-label="Recent admin activity">
      {groups.map(({ row, count }) => {
        const name = actorName(row, selfId);
        const outcome = row.outcome === "ok" ? null : OUTCOMES[row.outcome];
        const context = [row.target.label, productNames[row.product] ?? row.product].filter(Boolean).join(" · ");
        return (
          <Group key={row.id} component="li" gap="sm" wrap="nowrap" px="md" py="sm">
            <Avatar size={32} radius="xl" color="brand" variant="light">
              {initialsOf(name === "You" ? row.actor.email || name : name)}
            </Avatar>
            <Box flex={1} miw={0}>
              <Group gap={6} wrap="nowrap">
                <Text size="sm" truncate>
                  <Text span fw={600}>
                    {name}
                  </Text>{" "}
                  {auditActionLabel(row.action).toLowerCase()}
                </Text>
                {count > 1 && (
                  <Badge color="gray" variant="light" size="sm">
                    {count} times
                  </Badge>
                )}
              </Group>
              {context && (
                <Text size="xs" c="dimmed" truncate>
                  {context}
                </Text>
              )}
            </Box>
            {outcome && (
              <Badge color={TONE_COLORS[outcome.tone]} variant="light">
                {outcome.label}
              </Badge>
            )}
            <Text component="time" dateTime={new Date(row.at).toISOString()} title={formatDateTime(row.at)} size="xs" c="dimmed" className="tabular" miw={96} ta="right">
              {formatRelative(row.at)}
            </Text>
          </Group>
        );
      })}
    </Box>
  );
}
