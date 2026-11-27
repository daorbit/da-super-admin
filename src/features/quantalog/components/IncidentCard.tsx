import { Box, Group, Stack, Text } from "@mantine/core";
import { MessageSquarePlus, Trash2 } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";
import { IncidentUpdateFields } from "@/features/quantalog/components/IncidentFields";
import { deleteIncidentAction, postIncidentUpdateAction } from "@/features/quantalog/server/actions";
import type { QlIncident } from "@/features/quantalog/types";
import { formatDateTime } from "@/lib/format";

const IMPACT_TONES: Record<QlIncident["impact"], BadgeTone> = { minor: "warning", major: "danger", maintenance: "accent" };

export function IncidentCard({ incident, componentNames, canEdit }: { incident: QlIncident; componentNames: Record<string, string>; canEdit: boolean }) {
  return (
    <Card>
      <CardHeader
        title={
          <Group gap="xs">
            {incident.title}
            <Badge tone={IMPACT_TONES[incident.impact]}>{incident.impact}</Badge>
            <Badge tone={incident.resolvedAt ? "success" : "neutral"}>{incident.statusLabel}</Badge>
          </Group>
        }
        description={[
          `Started ${formatDateTime(incident.startedAt)}`,
          incident.resolvedAt && `ended ${formatDateTime(incident.resolvedAt)}`,
          incident.components.length > 0 && incident.components.map((id) => componentNames[id] ?? id).join(", "),
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          canEdit && (
            <>
              {!incident.resolvedAt && (
                <ConfirmActionButton
                  action={postIncidentUpdateAction}
                  values={{ id: incident.id, label: incident.title }}
                  label="Post Update"
                  icon={<MessageSquarePlus size={13} />}
                  title={`Update: ${incident.title}`}
                  description="Shown on the status page at the top of this incident."
                  confirmLabel="Post Update"
                >
                  <IncidentUpdateFields status={incident.status} />
                </ConfirmActionButton>
              )}
              <ConfirmActionButton
                action={deleteIncidentAction}
                values={{ id: incident.id, label: incident.title }}
                label="Delete"
                icon={<Trash2 size={13} />}
                iconOnly
                title={`Delete "${incident.title}"?`}
                description="It's removed from the status page and its history. Subscribers aren't told."
                confirmLabel="Delete"
                danger
              />
            </>
          )
        }
      />
      <Box className={classes.divided}>
        {incident.updates.map((update) => (
          <Stack key={update.id} gap={4} px="md" py="sm">
            <Group gap="xs">
              <Text size="sm" fw={600}>
                {update.statusLabel}
              </Text>
              <Text size="xs" c="dimmed">
                {formatDateTime(update.at)}
              </Text>
            </Group>
            <Text size="sm" className={classes.preLine}>
              {update.body}
            </Text>
          </Stack>
        ))}
      </Box>
    </Card>
  );
}
