import { SimpleGrid, Text } from "@mantine/core";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { PexloraRangeLinks } from "@/features/pexlora/components/PexloraRangeLinks";
import { PexloraTotalTile } from "@/features/pexlora/components/PexloraTotalTile";
import { pexloraCopy } from "@/features/pexlora/copy";
import { loadPxUsage } from "@/features/pexlora/server/queries";
import { usageFrom, type PxUsageRange } from "@/features/pexlora/usage-range";
import { formatCount, formatDate } from "@/lib/format";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

const MAX_DAYS = 31;

type PexloraUsageHistoryCardProps = { product: ProductView; admin: CurrentAdmin; userId: string; range?: PxUsageRange };

export async function PexloraUsageHistoryCard({ product, admin, userId, range }: PexloraUsageHistoryCardProps) {
  const result = await loadPxUsage(admin, userId, { from: usageFrom(range) });

  return (
    <Card>
      <CardHeader
        title={pexloraCopy.historyTitle}
        description={pexloraCopy.historyDescription}
        actions={<PexloraRangeLinks productKey={product.key} userId={userId} range={range} label="Usage period" />}
      />
      {!result.ok ? (
        <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
      ) : (
        <>
          <CardBody>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <PexloraTotalTile label="Files" value={formatCount(result.data.totals.files)} />
              <PexloraTotalTile label="Orbit AI requests" value={formatCount(result.data.totals.ai)} />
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
