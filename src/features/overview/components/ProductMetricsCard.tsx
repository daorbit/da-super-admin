import type { MetricsSummary } from "@da-orbit/platform-connector";
import { Group, Loader, SimpleGrid, Text } from "@mantine/core";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProductMark } from "@/components/ui/ProductMark";
import uiClasses from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { ProductStatusBadge } from "@/features/products/components/ProductStatusBadge";
import { metricsFor } from "@/features/overview/server/metrics";
import { formatCount } from "@/lib/format";
import { formatTotals } from "@/lib/money";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

type Figure = { label: string; value: string };

function summary(data: MetricsSummary) {
  const parts = [];
  if (data.users) parts.push(`${formatCount(data.users.total)} users`);
  if (data.paying !== null) parts.push(`${formatCount(data.paying)} paying`);
  if (data.users) parts.push(formatTotals(data.revenue));
  return parts.join(" · ");
}

function figures(data: MetricsSummary): Figure[] {
  if (data.extra.length) return data.extra.map((item) => ({ label: item.label, value: formatCount(item.value) }));
  const rows: Figure[] = [];
  if (data.users) {
    rows.push({ label: "Users", value: formatCount(data.users.total) });
    rows.push({ label: "New", value: formatCount(data.users.new) });
    if (data.users.active !== null) rows.push({ label: "Active", value: formatCount(data.users.active) });
  }
  if (data.paying !== null) rows.push({ label: "Paying", value: formatCount(data.paying) });
  return rows;
}

function Header({ product, description }: { product: ProductView; description?: string }) {
  return (
    <CardHeader
      title={
        <Group gap="xs" wrap="nowrap">
          <ProductMark productKey={product.key} name={product.name} size={24} />
          {product.name}
          <ProductStatusBadge status={product.status} />
        </Group>
      }
      description={description}
      actions={
        <ButtonLink href={routes.product(product.key)} variant="subtle" size="compact-sm" rightSection={<ArrowUpRight size={14} />}>
          Open Product
        </ButtonLink>
      }
    />
  );
}

type ProductMetricsCardProps = { product: ProductView; admin: CurrentAdmin; range: { from: string; to: string } };

export async function ProductMetricsCard({ product, admin, range }: ProductMetricsCardProps) {
  const result = await metricsFor(product, admin, range);
  if (!result.ok) {
    return (
      <Card>
        <Header product={product} />
        <Text size="sm" c="dimmed" p="md">
          {result.message}
        </Text>
      </Card>
    );
  }

  const rows = figures(result.data);
  return (
    <Card>
      <Header product={product} description={summary(result.data)} />
      <SimpleGrid cols={{ base: Math.min(2, rows.length), sm: Math.min(4, rows.length) }} spacing={0} className={uiClasses.figureGrid}>
        {rows.map((figure) => (
          <div key={figure.label} className={uiClasses.figureCell}>
            <Text size="sm" c="dimmed">
              {figure.label}
            </Text>
            <Text className="tabular" fz={24} fw={650} mt={6}>
              {figure.value}
            </Text>
          </div>
        ))}
      </SimpleGrid>
    </Card>
  );
}

export function ProductMetricsLoading({ product }: { product: ProductView }) {
  return (
    <Card aria-busy aria-label={`Loading ${product.name}`}>
      <Header product={product} />
      <div className={uiClasses.sectionLoader}>
        <Loader size="sm" />
      </div>
    </Card>
  );
}
