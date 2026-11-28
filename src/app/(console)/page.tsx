import { SimpleGrid, Stack, Title } from "@mantine/core";
import { ScrollText } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { routes } from "@/config/site";
import { AuditList } from "@/features/audit/components/AuditList";
import { PlatformTotalsRow, PlatformTotalsLoading } from "@/features/overview/components/PlatformTotalsRow";
import { ProductAlerts } from "@/features/overview/components/ProductAlerts";
import { ProductMetricsCard, ProductMetricsLoading } from "@/features/overview/components/ProductMetricsCard";
import { ProductTiles } from "@/features/overview/components/ProductTiles";
import { loadOverview } from "@/features/overview/server/queries";
import { metricProducts, OVERVIEW_DAYS, overviewRange } from "@/features/overview/server/metrics";
import { requireCurrentAdmin } from "@/server/auth/current-admin";
import { currentScope, withinScope } from "@/server/products/scope";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const admin = await requireCurrentAdmin();
  const includeAudit = can(admin.access, "audit:read");
  const [data, scope] = await Promise.all([loadOverview({ includeAudit, includeAdmins: can(admin.access, "admins:read") }), currentScope(admin)]);
  const visible = withinScope(
    data.products.filter((product) => can(admin.access, "products:read", product.key)),
    scope,
  );
  const measured = withinScope(metricProducts(data.products, admin), scope);
  const unmeasured = visible.filter((product) => !measured.includes(product));
  const hasTotals = measured.some((product) => product.kind === "standalone");
  const range = overviewRange();

  return (
    <Stack gap="xl">
      <PageHeader refreshable
        title="Overview"
        description={`${scope ? scope.name : "Every product you can see"}, last ${OVERVIEW_DAYS} days. Figures refresh every few minutes.`}
      />

      <ProductAlerts products={visible} />

      {hasTotals && (
        <Suspense fallback={<PlatformTotalsLoading />}>
          <PlatformTotalsRow products={measured} admin={admin} range={range} />
        </Suspense>
      )}

      <Stack gap="sm">
        <Title order={2}>{scope ? "Product" : "Products"}</Title>
        <SimpleGrid cols={{ base: 1, md: scope ? 1 : 2 }} spacing="md">
          {measured.map((product) => (
            <Suspense key={product.key} fallback={<ProductMetricsLoading product={product} />}>
              <ProductMetricsCard product={product} admin={admin} range={range} />
            </Suspense>
          ))}
        </SimpleGrid>
        {unmeasured.length > 0 && (
          <ProductTiles
            products={unmeasured.map((product) => ({
              key: product.key,
              name: product.name,
              status: product.status,
              connected: product.connected,
              connectorVersion: product.connectorVersion,
            }))}
          />
        )}
      </Stack>

      {includeAudit && (
        <Card>
          <CardHeader
            title="Recent admin activity"
            actions={
              <ButtonLink href={routes.audit} variant="subtle" color="gray" size="compact-xs">
                View All
              </ButtonLink>
            }
          />
          {data.recent.length ? <AuditList rows={data.recent} compact /> : <EmptyState icon={ScrollText} title="No activity yet" />}
        </Card>
      )}
    </Stack>
  );
}
