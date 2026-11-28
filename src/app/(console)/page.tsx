import { Grid, GridCol, Stack } from "@mantine/core";
import { ScrollText } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SegmentLinks } from "@/components/data/SegmentLinks";
import { SectionLoader } from "@/components/feedback/SectionLoader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { routes } from "@/config/site";
import { ActivityFeed } from "@/features/audit/components/ActivityFeed";
import { groupActivity } from "@/features/audit/group-activity";
import { ConnectionsCard } from "@/features/overview/components/ConnectionsCard";
import { NEEDS_ATTENTION_TITLE, NeedsAttentionCard } from "@/features/overview/components/NeedsAttentionCard";
import { PlatformTotalsLoading, PlatformTotalsRow } from "@/features/overview/components/PlatformTotalsRow";
import { ProductMetricsCard, ProductMetricsLoading } from "@/features/overview/components/ProductMetricsCard";
import { TrendsCard } from "@/features/overview/components/TrendsCard";
import { metricProducts, OVERVIEW_DAYS, OVERVIEW_PERIODS, overviewRange, parseOverviewDays } from "@/features/overview/server/metrics";
import { loadOverview } from "@/features/overview/server/queries";
import { hrefWith, param, type SearchParams } from "@/lib/search-params";
import { requireCurrentAdmin } from "@/server/auth/current-admin";
import { currentScope, withinScope } from "@/server/products/scope";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Overview" };

const ACTIVITY_ITEMS = 8;

export default async function OverviewPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requireCurrentAdmin();
  const includeAudit = can(admin.access, "audit:read");
  const [params, data, scope] = await Promise.all([searchParams, loadOverview({ includeAudit }), currentScope(admin)]);
  const days = parseOverviewDays(param(params, "days"));
  const range = overviewRange(days);
  const visible = withinScope(
    data.products.filter((product) => can(admin.access, "products:read", product.key)),
    scope,
  );
  const measured = withinScope(metricProducts(data.products, admin), scope);
  const hasTotals = measured.some((product) => product.kind === "standalone");
  const productNames = Object.fromEntries(data.products.map((product) => [product.key, product.name]));
  const periods = OVERVIEW_PERIODS.map((period) => ({
    key: String(period),
    label: `${period} days`,
    href: period === OVERVIEW_DAYS ? routes.home : hrefWith(routes.home, { days: String(period) }),
  }));
  const activity = groupActivity(data.recent, ACTIVITY_ITEMS);

  return (
    <Stack gap="xl">
      <PageHeader
        refreshable
        title="Overview"
        description={`${scope ? scope.name : "Every product you can see"} in the last ${days} days.`}
        actions={<SegmentLinks label="Period" active={String(days)} segments={periods} />}
      />

      {hasTotals && (
        <Suspense key={`totals:${days}`} fallback={<PlatformTotalsLoading />}>
          <PlatformTotalsRow products={measured} admin={admin} range={range} days={days} />
        </Suspense>
      )}

      <Grid gap="lg" align="stretch">
        <GridCol span={{ base: 12, lg: 8 }}>
          <TrendsCard days={days} />
        </GridCol>
        <GridCol span={{ base: 12, lg: 4 }}>
          <Suspense key={`attention:${days}`} fallback={<SectionLoader title={NEEDS_ATTENTION_TITLE} />}>
            <NeedsAttentionCard products={visible} admin={admin} since={new Date(range.from)} />
          </Suspense>
        </GridCol>
        <GridCol span={{ base: 12, lg: 8 }}>
          <Stack gap="lg">
            {measured.map((product) => (
              <Suspense key={`${product.key}:${days}`} fallback={<ProductMetricsLoading product={product} />}>
                <ProductMetricsCard product={product} admin={admin} range={range} />
              </Suspense>
            ))}
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, lg: 4 }}>{visible.length > 0 && <ConnectionsCard products={visible} />}</GridCol>
      </Grid>

      {includeAudit && (
        <Card>
          <CardHeader
            title="Recent admin activity"
            description="Repeated actions are grouped"
            actions={
              <ButtonLink href={routes.audit} variant="subtle" size="compact-sm">
                Open Audit Log
              </ButtonLink>
            }
          />
          {activity.length ? <ActivityFeed groups={activity} selfId={admin.id} productNames={productNames} /> : <EmptyState icon={ScrollText} title="No activity yet" />}
        </Card>
      )}
    </Stack>
  );
}
