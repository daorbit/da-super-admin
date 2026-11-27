import { Paper, Skeleton, SimpleGrid } from "@mantine/core";
import { Stat } from "@/components/ui/Stat";
import { OVERVIEW_DAYS, platformTotals } from "@/features/overview/server/metrics";
import { formatCount } from "@/lib/format";
import { formatTotals } from "@/lib/money";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

type PlatformTotalsRowProps = { products: ProductView[]; admin: CurrentAdmin; range: { from: string; to: string } };

export async function PlatformTotalsRow({ products, admin, range }: PlatformTotalsRowProps) {
  const totals = await platformTotals(products, admin, range);
  const partial = totals.reporting < totals.expected ? `${totals.reporting} of ${totals.expected} products reporting` : undefined;

  return (
    <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="sm">
      <Stat label="Registered users" value={formatCount(totals.users)} detail={partial ?? "Quantalog and Pexlora accounts"} />
      <Stat label={`New users, ${OVERVIEW_DAYS} days`} value={formatCount(totals.newUsers)} detail={partial} />
      <Stat label="Paying customers" value={formatCount(totals.paying)} detail="Active paid plans and passes" />
      <Stat label={`Revenue, ${OVERVIEW_DAYS} days`} value={formatTotals(totals.revenue)} detail="Captured payments, before refunds" />
    </SimpleGrid>
  );
}

export function PlatformTotalsSkeleton() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 2, lg: 4 }} spacing="sm">
      {Array.from({ length: 4 }, (_, index) => (
        <Paper key={index} p="md">
          <Skeleton height={12} width="50%" />
          <Skeleton height={24} width="70%" mt="sm" />
        </Paper>
      ))}
    </SimpleGrid>
  );
}
