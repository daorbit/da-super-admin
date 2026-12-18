import { SimpleGrid, Stack, Text } from "@mantine/core";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { PexloraFileBreakdown } from "@/features/pexlora/components/PexloraFileBreakdown";
import { PexloraFormatChange } from "@/features/pexlora/components/PexloraFormatChange";
import { PexloraRangeLinks } from "@/features/pexlora/components/PexloraRangeLinks";
import { PexloraRecentFilesTable } from "@/features/pexlora/components/PexloraRecentFilesTable";
import { PexloraTotalTile } from "@/features/pexlora/components/PexloraTotalTile";
import { pexloraCopy } from "@/features/pexlora/copy";
import { loadPxFiles } from "@/features/pexlora/server/queries";
import type { PxFileActivity } from "@/features/pexlora/types";
import { usageFrom, type PxUsageRange } from "@/features/pexlora/usage-range";
import { formatBytes, formatCount } from "@/lib/format";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

function FilesSummary({ activity }: { activity: PxFileActivity }) {
  const { totals, conversions, tools, recent } = activity;
  return (
    <>
      <CardBody>
        <Stack gap="lg">
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            <PexloraTotalTile label="Files processed" value={formatCount(totals.files)} />
            <PexloraTotalTile label="Size before" value={formatBytes(totals.inputBytes)} />
            <PexloraTotalTile label="Size after" value={formatBytes(totals.outputBytes)} />
          </SimpleGrid>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl">
            <PexloraFileBreakdown
              title="File types"
              total={totals.files}
              rows={conversions.map(({ from, to, files }) => ({ key: `${from}-${to}`, label: <PexloraFormatChange from={from} to={to} />, files }))}
            />
            <PexloraFileBreakdown
              title="Tools used"
              total={totals.files}
              rows={tools.map(({ tool, files }) => ({ key: tool, label: <Text size="sm">{tool}</Text>, files }))}
            />
          </SimpleGrid>
        </Stack>
      </CardBody>
      <PexloraRecentFilesTable events={recent} />
      {totals.runs > recent.length && (
        <Text size="xs" c="dimmed" px="md" py="sm">
          {pexloraCopy.filesShown(recent.length, totals.runs)}
        </Text>
      )}
    </>
  );
}

type PexloraFilesCardProps = { product: ProductView; admin: CurrentAdmin; userId: string; range?: PxUsageRange };

export async function PexloraFilesCard({ product, admin, userId, range }: PexloraFilesCardProps) {
  const result = await loadPxFiles(admin, userId, { from: usageFrom(range) });

  return (
    <Card>
      <CardHeader
        title={pexloraCopy.filesTitle}
        description={pexloraCopy.filesDescription}
        actions={<PexloraRangeLinks productKey={product.key} userId={userId} range={range} label="File activity period" />}
      />
      {!result.ok ? (
        <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
      ) : result.data.totals.runs === 0 ? (
        <Text size="sm" c="dimmed" p="md">
          {pexloraCopy.filesEmpty}
        </Text>
      ) : (
        <FilesSummary activity={result.data} />
      )}
    </Card>
  );
}
