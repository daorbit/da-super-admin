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
import { PlatformTotalsRow, PlatformTotalsSkeleton } from "@/features/overview/components/PlatformTotalsRow";
import { ProductMetricsCard, ProductMetricsSkeleton } from "@/features/overview/components/ProductMetricsCard";
import { ProductTiles } from "@/features/overview/components/ProductTiles";
import { loadOverview } from "@/features/overview/server/queries";
import { metricProducts, OVERVIEW_DAYS, overviewRange } from "@/features/overview/server/metrics";
import { requireCurrentAdmin } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const admin = await requireCurrentAdmin();
  const includeAudit = can(admin.access, "audit:read");
  const data = await loadOverview({ includeAudit, includeAdmins: can(admin.access, "admins:read") });
  const visible = data.products.filter((product) => can(admin.access, "products:read", product.key));
  const measured = metricProducts(data.products, admin);
  const unmeasured = visible.filter((product) => !measured.includes(product));
  const range = overviewRange();
  const firstName = admin.name.split(" ")[0] ?? admin.name;

  return (
    <Stack gap="xl">
      <PageHeader title={`Welcome back, ${firstName}`} description={`Last ${OVERVIEW_DAYS} days across every product you can see. Figures refresh every few minutes.`} />

      {measured.length > 0 && (
        <Suspense fallback={<PlatformTotalsSkeleton />}>
          <PlatformTotalsRow products={measured} admin={admin} range={range} />
        </Suspense>
      )}

      <Stack gap="sm">
        <Title order={2}>Products</Title>
        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          {measured.map((product) => (
            <Suspense key={product.key} fallback={<ProductMetricsSkeleton product={product} />}>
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
            title="Recent activity"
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
