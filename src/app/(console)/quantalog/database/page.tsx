import { SimpleGrid, Stack, Text } from "@mantine/core";
import { Database, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { DbConnectionFields } from "@/features/quantalog/components/DbConnectionFields";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { UsageBar } from "@/features/quantalog/components/UsageBar";
import { addDbConnectionAction, removeDbConnectionAction } from "@/features/quantalog/server/actions";
import { loadDbConnections, loadDbStats } from "@/features/quantalog/server/queries";
import { formatBytes, formatCount, formatDate } from "@/lib/format";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Database" };

const TOP_COLLECTIONS = 15;

export default async function QuantalogDatabasePage() {
  const admin = await requirePermission("config:read", QUANTALOG_KEY);
  const [stats, connections] = await Promise.all([loadDbStats(admin), loadDbConnections(admin)]);
  const canEdit = can(admin.access, "config:edit", QUANTALOG_KEY);

  return (
    <QuantalogPage
      title="Database"
      description="Storage used by Quantalog's database, media and Workers AI, and other databases you watch."
      error={stats.ok ? undefined : stats.message}
      actions={
        canEdit && (
          <ConfirmActionButton
            action={addDbConnectionAction}
            values={{}}
            label="Watch a Database"
            icon={<Plus size={15} />}
            size="sm"
            title="Watch another database"
            description="Quantalog connects once to check it works, then reads its storage figures when you open this page."
            confirmLabel="Add Database"
          >
            <DbConnectionFields />
          </ConfirmActionButton>
        )
      }
    >
      {stats.ok && (
        <Stack gap="lg">
          <StatGroup label="Database storage">
            <Stat label="Storage used" value={formatBytes(stats.data.used)} detail={`of ${formatBytes(stats.data.limit)}`} />
            <Stat label="Collections" value={formatCount(stats.data.collections)} detail={stats.data.name} />
            <Stat label="Documents" value={formatCount(stats.data.objects)} />
            <Stat label="Indexes" value={formatBytes(stats.data.indexSize)} />
          </StatGroup>

          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
            <Card>
              <CardHeader title="Limits" />
              <CardBody>
                <Stack gap="lg">
                  <UsageBar label="Database" used={stats.data.used} limit={stats.data.limit} format={formatBytes} />
                  {stats.data.cloudinary && (
                    <>
                      <UsageBar label={`Media storage (${stats.data.cloudinary.plan})`} used={stats.data.cloudinary.storageUsed} limit={stats.data.cloudinary.storageLimit} format={formatBytes} />
                      <UsageBar label="Media bandwidth" used={stats.data.cloudinary.bandwidthUsed} limit={stats.data.cloudinary.bandwidthLimit} format={formatBytes} />
                    </>
                  )}
                  {stats.data.workersAi.map((account) => (
                    <UsageBar key={account.label} label={`Workers AI today, ${account.label}`} used={account.neuronsToday} limit={account.dailyLimit} format={(value) => `${formatCount(Math.round(value))} neurons`} />
                  ))}
                </Stack>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Workers AI models today" />
              {stats.data.workersAi.flatMap((account) => account.models).length === 0 ? (
                <Text size="sm" c="dimmed" p="md">
                  No AI requests yet today.
                </Text>
              ) : (
                <Table minWidth={420}>
                  <THead>
                    <Tr>
                      <Th>Model</Th>
                      <Th ta="right">Requests</Th>
                      <Th ta="right">Neurons</Th>
                      <Th ta="right">Avg time</Th>
                    </Tr>
                  </THead>
                  <TBody>
                    {stats.data.workersAi.flatMap((account) =>
                      account.models.map((model) => (
                        <Tr key={`${account.label}:${model.modelId}`}>
                          <Td>
                            <Text size="sm" truncate maw={220}>
                              {model.modelId.split("/").pop()}
                            </Text>
                            {model.failed > 0 && <Badge tone="danger">{model.failed} failed</Badge>}
                          </Td>
                          <Td ta="right" className="tabular">
                            {formatCount(model.requests)}
                          </Td>
                          <Td ta="right" className="tabular">
                            {formatCount(Math.round(model.neurons))}
                          </Td>
                          <Td ta="right" className="tabular">
                            {Math.round(model.avgLatencyMs)} ms
                          </Td>
                        </Tr>
                      )),
                    )}
                  </TBody>
                </Table>
              )}
            </Card>
          </SimpleGrid>

          <Card>
            <CardHeader title="Largest collections" />
            <Table minWidth={620}>
              <THead>
                <Tr>
                  <Th>Collection</Th>
                  <Th ta="right">Documents</Th>
                  <Th ta="right">Data</Th>
                  <Th ta="right">On disk</Th>
                  <Th ta="right">Indexes</Th>
                </Tr>
              </THead>
              <TBody>
                {[...stats.data.collectionStats]
                  .sort((a, b) => b.storageSize + b.indexSize - (a.storageSize + a.indexSize))
                  .slice(0, TOP_COLLECTIONS)
                  .map((collection) => (
                    <Tr key={collection.name}>
                      <Td>
                        <Text size="sm" ff="monospace">
                          {collection.name}
                        </Text>
                      </Td>
                      <Td ta="right" className="tabular">
                        {formatCount(collection.count)}
                      </Td>
                      <Td ta="right" className="tabular">
                        {formatBytes(collection.dataSize)}
                      </Td>
                      <Td ta="right" className="tabular">
                        {formatBytes(collection.storageSize)}
                      </Td>
                      <Td ta="right" className="tabular">
                        {formatBytes(collection.indexSize)}
                      </Td>
                    </Tr>
                  ))}
              </TBody>
            </Table>
          </Card>

          <Card>
            <CardHeader title="Watched databases" description="Other databases whose storage you keep an eye on, such as DA Forms and Invoicing." />
            {!connections.ok ? (
              <Text size="sm" c="dimmed" p="md">
                {connections.message}
              </Text>
            ) : connections.data.length === 0 ? (
              <EmptyState icon={Database} title="None yet" description="Add one with Watch a Database." />
            ) : (
              <Table minWidth={620}>
                <THead>
                  <Tr>
                    <Th>Name</Th>
                    <Th>Host</Th>
                    <Th ta="right">Limit</Th>
                    <Th>Added</Th>
                    {canEdit && <Th ta="right">Actions</Th>}
                  </Tr>
                </THead>
                <TBody>
                  {connections.data.map((connection) => (
                    <Tr key={connection.id}>
                      <Td>
                        <Text size="sm" fw={600}>
                          {connection.label}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {connection.dbName}
                        </Text>
                      </Td>
                      <Td>
                        <Text size="sm" c="dimmed" truncate maw={260}>
                          {connection.host}
                        </Text>
                      </Td>
                      <Td ta="right" className="tabular">
                        {formatBytes(connection.limit)}
                      </Td>
                      <Td>
                        <Text size="sm" c="dimmed">
                          {formatDate(connection.createdAt)}
                        </Text>
                      </Td>
                      {canEdit && (
                        <Td ta="right">
                          <ConfirmActionButton
                            action={removeDbConnectionAction}
                            values={{ id: connection.id, label: connection.label }}
                            label="Remove"
                            icon={<Trash2 size={13} />}
                            title={`Stop watching ${connection.label}?`}
                            description="Quantalog deletes the saved connection string. The database itself isn't touched."
                            confirmLabel="Remove"
                            danger
                          />
                        </Td>
                      )}
                    </Tr>
                  ))}
                </TBody>
              </Table>
            )}
          </Card>
        </Stack>
      )}
    </QuantalogPage>
  );
}
