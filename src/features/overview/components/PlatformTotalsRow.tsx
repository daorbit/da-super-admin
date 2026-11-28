import { SimpleGrid } from "@mantine/core";
import { Activity, CreditCard, IndianRupee, Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { KpiCard, KpiCardLoading, KpiMeter, KpiNote } from "@/components/ui/KpiCard";
import { platformTotals, type OverviewDays } from "@/features/overview/server/metrics";
import { formatCount, formatPercent } from "@/lib/format";
import { formatTotals } from "@/lib/money";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

type PlatformTotalsRowProps = { products: ProductView[]; admin: CurrentAdmin; range: { from: string; to: string }; days: OverviewDays };

type Tile = { label: string; icon: LucideIcon; color: string };

const TILES = {
  users: { label: "Registered users", icon: Users, color: "brand" },
  paying: { label: "Paying customers", icon: CreditCard, color: "teal" },
  revenue: { label: "Revenue", icon: IndianRupee, color: "orange" },
  active: { label: "Active users", icon: Activity, color: "blue" },
} satisfies Record<string, Tile>;

const share = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);

function TotalsGrid({ children }: { children: ReactNode }) {
  return (
    <SimpleGrid component="section" aria-label="Key numbers" cols={{ base: 1, xs: 2, lg: 4 }} spacing="md">
      {children}
    </SimpleGrid>
  );
}

export async function PlatformTotalsRow({ products, admin, range, days }: PlatformTotalsRowProps) {
  const totals = await platformTotals(products, admin, range);
  const partial = totals.reporting < totals.expected ? ` · ${totals.reporting} of ${totals.expected} products reporting` : "";
  const { users, paying, revenue, active } = TILES;

  return (
    <TotalsGrid>
      <KpiCard
        {...users}
        value={formatCount(totals.users)}
        footer={<KpiNote badge={`+${formatCount(totals.newUsers)}`}>{`new in ${days} days${partial}`}</KpiNote>}
      />
      <KpiCard
        {...paying}
        value={formatCount(totals.paying)}
        footer={<KpiMeter percent={share(totals.paying, totals.users)} color="teal">{`${formatPercent(totals.paying, totals.users)} of users on a paid plan`}</KpiMeter>}
      />
      <KpiCard {...revenue} value={formatTotals(totals.revenue)} footer={<KpiNote>{`Captured in ${days} days, before refunds`}</KpiNote>} />
      <KpiCard
        {...active}
        value={totals.active === null ? "—" : formatCount(totals.active)}
        footer={
          totals.active === null ? (
            <KpiNote>Not reported by these products</KpiNote>
          ) : (
            <KpiMeter percent={share(totals.active, totals.users)} color="blue">{`${formatPercent(totals.active, totals.users)} of users active in ${days} days`}</KpiMeter>
          )
        }
      />
    </TotalsGrid>
  );
}

export function PlatformTotalsLoading() {
  return (
    <TotalsGrid>
      {Object.values(TILES).map((tile) => (
        <KpiCardLoading key={tile.label} {...tile} />
      ))}
    </TotalsGrid>
  );
}
