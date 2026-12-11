import { SimpleGrid, Stack, Text } from "@mantine/core";
import { SegmentLinks } from "@/components/data/SegmentLinks";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import uiClasses from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { ALL_STATUSES, paramSegments } from "@/features/customers/segments";
import { pexloraCopy } from "@/features/pexlora/copy";
import { loadPxUsage } from "@/features/pexlora/server/queries";
import { PX_USAGE_PARAM, PX_USAGE_RANGE_LABELS, usageFrom, type PxUsageRange } from "@/features/pexlora/usage-range";
import { formatCount, formatDate } from "@/lib/format";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

const MAX_DAYS = 31;

function TotalTile({ label, value }: { label: string; value: number }) {
  return (
    <Stack gap={6} className={uiClasses.limitTile}>
      <Text size="sm" fw={500}>
        {label}
      </Text>
      <Text className="tabular" fz={26} fw={650} lh={1.1}>
        {formatCount(value)}
      </Text>
    </Stack>
  );
}

type PexloraUsageHistoryCardProps = { product: ProductView; admin: CurrentAdmin; userId: string; range?: PxUsageRange };

export async function PexloraUsageHistoryCard({ product, admin, userId, range }: PexloraUsageHistoryCardProps) {
  const result = await loadPxUsage(admin, userId, { from: usageFrom(range) });
  const segments = paramSegments(routes.user(product.key, userId), PX_USAGE_PARAM, PX_USAGE_RANGE_LABELS, {}, "All time");

  return (
    <Card>
      <CardHeader
        title={pexloraCopy.historyTitle}
        description={pexloraCopy.historyDescription}
        actions={<SegmentLinks label="Usage period" active={range ?? ALL_STATUSES} segments={segments} keepScroll />}
      />
      {!result.ok ? (
        <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
      ) : (
        <>
          <CardBody>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <TotalTile label="Files" value={result.data.totals.files} />
              <TotalTile label="Orbit AI requests" value={result.data.totals.ai} />
            </SimpleGrid>
          </CardBody>
          {result.data.days.length === 0 ? (
            <Text size="sm" c="dimmed" px="md" pb="md">
              {pexloraCopy.historyEmpty}
            </Text>
          ) : (
            <>
              <Table minWidth={420}>
                <THead>
                  <Tr>
                    <Th>Day</Th>
                    <Th ta="right">Files</Th>
                    <Th ta="right">Orbit AI</Th>
                  </Tr>
                </THead>
                <TBody>
                  {result.data.days.slice(0, MAX_DAYS).map((day) => (
                    <Tr key={day.day}>
                      <Td>
                        <Text size="sm">{formatDate(day.day)}</Text>
                      </Td>
                      <Td ta="right">
                        <Text size="sm" className="tabular">
                          {formatCount(day.files)}
                        </Text>
                      </Td>
                      <Td ta="right">
                        <Text size="sm" className="tabular">
                          {formatCount(day.ai)}
                        </Text>
                      </Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
              {result.data.days.length > MAX_DAYS && (
                <Text size="xs" c="dimmed" px="md" py="sm">
                  {pexloraCopy.historyDaysShown(MAX_DAYS, result.data.days.length)}
                </Text>
              )}
            </>
          )}
        </>
      )}
    </Card>
  );
}
