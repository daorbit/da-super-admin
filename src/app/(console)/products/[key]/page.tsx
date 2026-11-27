import { SimpleGrid, Stack } from "@mantine/core";
import { ScrollText } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTabs } from "@/components/navigation/PageTabs";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { routes } from "@/config/site";
import { AuditList } from "@/features/audit/components/AuditList";
import { ProductCapabilitiesCard } from "@/features/products/components/ProductCapabilitiesCard";
import { ProductDetailsCard } from "@/features/products/components/ProductDetailsCard";
import { ProductHeader } from "@/features/products/components/ProductHeader";
import { ProductHealthStrip } from "@/features/products/components/ProductHealthStrip";
import { ProductSettingsForm } from "@/features/products/components/ProductSettingsForm";
import { ProductStatusControl } from "@/features/products/components/ProductStatusControl";
import { changeProductStatus, saveProductSettings, testProductConnection } from "@/features/products/server/actions";
import { hrefWith, param, type SearchParams } from "@/lib/search-params";
import { listAuditEvents } from "@/server/audit/queries";
import { requirePermission } from "@/server/auth/current-admin";
import { listProducts } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Product" };

const TABS = { overview: "Overview", settings: "Settings", activity: "Activity" } as const;
type TabKey = keyof typeof TABS;

function pickTab(value: string | undefined, allowed: TabKey[]): TabKey {
  return allowed.find((tab) => tab === value) ?? "overview";
}

type ProductPageProps = { params: Promise<{ key: string }>; searchParams: Promise<SearchParams> };

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const [{ key }, query] = await Promise.all([params, searchParams]);
  const admin = await requirePermission("products:read", key);
  const products = await listProducts();
  const product = products.find((entry) => entry.key === key);
  if (!product) notFound();

  const canAudit = can(admin.access, "audit:read");
  const allowed: TabKey[] = canAudit ? ["overview", "settings", "activity"] : ["overview", "settings"];
  const tab = pickTab(param(query, "tab"), allowed);
  const path = routes.product(product.key);
  const host = products.find((entry) => entry.key === product.hostProductKey) ?? null;
  const hosted = products.filter((entry) => entry.hostProductKey === product.key);
  const activity = tab === "activity" ? await listAuditEvents({ product: product.key }, 25) : null;

  return (
    <Stack gap="lg">
      <ProductHeader product={product} checkAction={testProductConnection.bind(null, product.key)} />
      <PageTabs
        label="Product sections"
        active={tab}
        tabs={allowed.map((entry) => ({ key: entry, label: TABS[entry], href: entry === "overview" ? path : hrefWith(path, { tab: entry }) }))}
      />

      {tab === "overview" && (
        <Stack gap="lg">
          <ProductHealthStrip product={product} />
          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
            <ProductCapabilitiesCard product={product} />
            <ProductDetailsCard product={product} host={host} hosted={hosted} />
          </SimpleGrid>
        </Stack>
      )}

      {tab === "settings" && (
        <Stack gap="lg">
          <ProductSettingsForm
            action={saveProductSettings.bind(null, product.key)}
            initial={{ description: product.description, baseUrl: product.baseUrl, healthPath: product.healthPath }}
            readOnly={!can(admin.access, "products:configure", product.key)}
          />
          <ProductStatusControl
            action={changeProductStatus.bind(null, product.key)}
            status={product.status}
            canToggle={can(admin.access, "products:toggle", product.key)}
          />
        </Stack>
      )}

      {activity && (
        <Card>
          <CardHeader title="Admin activity" description={`Actions taken on ${product.name} from this console, newest first.`} />
          {activity.rows.length ? <AuditList rows={activity.rows} /> : <EmptyState icon={ScrollText} title="Nothing recorded yet" />}
        </Card>
      )}
    </Stack>
  );
}
