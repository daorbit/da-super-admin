import { Group, SimpleGrid, Stack, Text } from "@mantine/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductOverviewCard } from "@/features/products/components/ProductOverviewCard";
import { ProductSettingsForm } from "@/features/products/components/ProductSettingsForm";
import { ProductStatusBadge } from "@/features/products/components/ProductStatusBadge";
import { ProductStatusControl } from "@/features/products/components/ProductStatusControl";
import { changeProductStatus, saveProductSettings, testProductConnection } from "@/features/products/server/actions";
import { requirePermission } from "@/server/auth/current-admin";
import { can } from "@/server/rbac/access";
import { getProduct } from "@/server/products/products.service";

export const metadata: Metadata = { title: "Product" };

export default async function ProductPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const admin = await requirePermission("products:read", key);
  const product = await getProduct(key);
  if (!product) notFound();
  const host = product.hostProductKey ? await getProduct(product.hostProductKey) : null;

  return (
    <Stack gap="lg">
      <PageHeader
        title={product.name}
        description={
          <Group gap="xs">
            <ProductStatusBadge status={product.status} />
            <Text size="sm" c="dimmed">
              {product.description}
            </Text>
          </Group>
        }
      />
      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        <Stack gap="lg">
          <ProductOverviewCard product={product} hostName={host?.name} checkAction={testProductConnection.bind(null, product.key)} />
          <ProductStatusControl
            action={changeProductStatus.bind(null, product.key)}
            status={product.status}
            canToggle={can(admin.access, "products:toggle", product.key)}
          />
        </Stack>
        <ProductSettingsForm
          action={saveProductSettings.bind(null, product.key)}
          initial={{ description: product.description, baseUrl: product.baseUrl, healthPath: product.healthPath }}
          readOnly={!can(admin.access, "products:configure", product.key)}
        />
      </SimpleGrid>
    </Stack>
  );
}
