import { Skeleton } from "@mantine/core";
import { Stat, StatGroup } from "@/components/ui/Stat";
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
    <StatGroup label="Key numbers">
      <Stat label="Registered users" value={formatCount(totals.users)} detail={partial ?? "Accounts in scope"} />
      <Stat label={`New users, ${OVERVIEW_DAYS} days`} value={formatCount(totals.newUsers)} detail={partial} />
      <Stat label="Paying customers" value={formatCount(totals.paying)} detail="Active paid plans and passes" />
      <Stat label={`Revenue, ${OVERVIEW_DAYS} days`} value={formatTotals(totals.revenue)} detail="Captured payments, before refunds" />
    </StatGroup>
  );
}

const LABELS = ["Registered users", "New users", "Paying customers", "Revenue"];

export function PlatformTotalsSkeleton() {
  return (
    <StatGroup label="Key numbers">
      {LABELS.map((label) => (
        <Stat key={label} label={label} value={<Skeleton height={28} width="60%" />} />
      ))}
    </StatGroup>
  );
}
