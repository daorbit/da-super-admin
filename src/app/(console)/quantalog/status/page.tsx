import { Group, Stack, Text, Title } from "@mantine/core";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { IncidentCard } from "@/features/quantalog/components/IncidentCard";
import { IncidentFields } from "@/features/quantalog/components/IncidentFields";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { createIncidentAction } from "@/features/quantalog/server/actions";
import { loadStatusOverview } from "@/features/quantalog/server/queries";
import { formatCount, formatRelative } from "@/lib/format";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Status Page" };

const STATE_TONES: Record<string, BadgeTone> = { operational: "success", maintenance: "accent", degraded: "warning", outage: "danger" };

export default async function QuantalogStatusPage() {
  const admin = await requirePermission("config:read", QUANTALOG_KEY);
  const status = await loadStatusOverview(admin);
  const canEdit = can(admin.access, "config:edit", QUANTALOG_KEY);
  const componentNames = status.ok ? Object.fromEntries(status.data.components.map((component) => [component.id, component.name])) : {};

  return (
    <QuantalogPage
      title="Status page"
      description="Quantalog's public status page: live checks every 5 minutes, incidents and planned maintenance."
      error={status.ok ? undefined : status.message}
      actions={
        canEdit &&
        status.ok && (
          <ConfirmActionButton
            action={createIncidentAction}
            values={{}}
            label="New Incident"
            icon={<Plus size={15} />}
            variant="filled"
            size="sm"
            title="Post an incident"
            description="It appears on the public status page straight away."
            confirmLabel="Post Incident"
          >
            <IncidentFields components={status.data.components} />
          </ConfirmActionButton>
        )
      }
    >
      {status.ok && (
        <Stack gap="lg">
          <StatGroup label="Status page">
            <Stat label="Open incidents" value={formatCount(status.data.open.length)} />
            <Stat label="Subscribers" value={formatCount(status.data.subscribers.confirmed)} detail={`${status.data.subscribers.pending} waiting to confirm`} />
            <Stat label="Emails queued" value={formatCount(status.data.pendingEmails)} />
          </StatGroup>

          <Card>
            <CardHeader title="Live checks" />
            <Table minWidth={620}>
              <THead>
                <Tr>
                  <Th>Part</Th>
                  <Th>State</Th>
                  <Th>Last check</Th>
                  <Th ta="right">Response</Th>
                </Tr>
              </THead>
              <TBody>
                {status.data.components.map((component) => (
                  <Tr key={component.id}>
                    <Td>
                      <Text size="sm" fw={600}>
                        {component.name}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {component.message}
                      </Text>
                    </Td>
                    <Td>
                      <Badge tone={STATE_TONES[component.state] ?? "neutral"} dot>
                        {component.state}
                      </Badge>
                    </Td>
                    <Td>
                      <Text size="sm" c="dimmed">
                        {formatRelative(component.lastCheckedAt)}
                      </Text>
                    </Td>
                    <Td ta="right" className="tabular">
                      {component.latencyMs !== null ? `${component.latencyMs} ms` : "—"}
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </Card>

          <Stack gap="sm">
            <Group justify="space-between">
              <Title order={2}>Open</Title>
            </Group>
            {status.data.open.length === 0 ? (
              <Text size="sm" c="dimmed">
                Nothing open. The status page shows everything as working.
              </Text>
            ) : (
              status.data.open.map((incident) => <IncidentCard key={incident.id} incident={incident} componentNames={componentNames} canEdit={canEdit} />)
            )}
          </Stack>

          {status.data.closed.length > 0 && (
            <Stack gap="sm">
              <Title order={2}>Past incidents</Title>
              {status.data.closed.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} componentNames={componentNames} canEdit={canEdit} />
              ))}
            </Stack>
          )}
        </Stack>
      )}
    </QuantalogPage>
  );
}
