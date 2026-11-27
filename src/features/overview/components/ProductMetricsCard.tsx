import type { MetricsSummary } from "@da-orbit/platform-connector";
import { Group, SimpleGrid, Skeleton, Text } from "@mantine/core";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProductMark } from "@/components/ui/ProductMark";
import { routes } from "@/config/site";
import { ProductStatusBadge } from "@/features/products/components/ProductStatusBadge";
import { metricsFor } from "@/features/overview/server/metrics";
import { formatCount } from "@/lib/format";
import { formatTotals } from "@/lib/money";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

function figures(data: MetricsSummary) {
  const rows: { label: string; value: string }[] = [];
  if (data.users) {
    rows.push({ label: "Users", value: formatCount(data.users.total) });
    rows.push({ label: "New", value: formatCount(data.users.new) });
    if (data.users.active !== null) rows.push({ label: "Active", value: formatCount(data.users.active) });
  }
  if (data.paying !== null) rows.push({ label: "Paying", value: formatCount(data.paying) });
  if (data.users) rows.push({ label: "Revenue", value: formatTotals(data.revenue) });
  return [...rows, ...data.extra.map((item) => ({ label: item.label, value: formatCount(item.value) }))];
}

function Header({ product }: { product: ProductView }) {
  return (
    <CardHeader
      title={
        <Group gap="xs" wrap="nowrap">
          <ProductMark productKey={product.key} name={product.name} />
          {product.name}
          <ProductStatusBadge status={product.status} />
        </Group>
      }
      actions={
        <ButtonLink href={routes.product(product.key)} variant="subtle" color="gray" size="compact-xs" rightSection={<ArrowUpRight size={13} />}>
          Open
        </ButtonLink>
      }
    />
  );
}

type ProductMetricsCardProps = { product: ProductView; admin: CurrentAdmin; range: { from: string; to: string } };

export async function ProductMetricsCard({ product, admin, range }: ProductMetricsCardProps) {
  const result = await metricsFor(product, admin, range);
  return (
    <Card>
      <Header product={product} />
      {result.ok ? (
        <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="md" verticalSpacing="md" p="md">
          {figures(result.data).map((row) => (
            <div key={row.label}>
              <Text size="xs" c="dimmed">
                {row.label}
              </Text>
              <Text size="lg" fw={600} className="tabular">
                {row.value}
              </Text>
            </div>
          ))}
        </SimpleGrid>
      ) : (
        <Text size="sm" c="dimmed" p="md">
          {result.message}
        </Text>
      )}
    </Card>
  );
}

export function ProductMetricsSkeleton({ product }: { product: ProductView }) {
  return (
    <Card aria-busy>
      <Header product={product} />
      <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="md" p="md">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index}>
            <Skeleton height={10} width="60%" />
            <Skeleton height={18} width="80%" mt={6} />
          </div>
        ))}
      </SimpleGrid>
    </Card>
  );
}
