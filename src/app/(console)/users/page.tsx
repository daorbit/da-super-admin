import { Stack } from "@mantine/core";
import { Users } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SegmentLinks } from "@/components/data/SegmentLinks";
import { SectionSkeleton } from "@/components/feedback/SectionSkeleton";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { routes } from "@/config/site";
import { ProductUsersSection } from "@/features/customers/components/ProductUsersSection";
import { UserSearchForm } from "@/features/customers/components/UserSearchForm";
import { hrefWith, param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { productsFor } from "@/server/products/scope";

export const metadata: Metadata = { title: "Users" };

const ALL = "all";

export default async function UsersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("users:read");
  const [params, products] = await Promise.all([searchParams, productsFor(admin, "users", "users:read")]);
  const query = param(params, "q")?.slice(0, 100);
  const selected = products.find((product) => product.key === param(params, "product"));
  const shown = selected ? [selected] : products;

  return (
    <Stack gap="lg">
      <PageHeader title="Users" description="People with accounts in each product. Accounts with the same verified email are linked automatically." />
      <Stack gap="sm">
        <UserSearchForm query={query} product={selected?.key} />
        {products.length > 1 && (
          <SegmentLinks
            label="Product"
            active={selected?.key ?? ALL}
            segments={[
              { key: ALL, label: "All products", href: hrefWith(routes.users, { q: query }) },
              ...products.map((product) => ({ key: product.key, label: product.name, href: hrefWith(routes.users, { q: query, product: product.key }) })),
            ]}
          />
        )}
      </Stack>
      {shown.length === 0 ? (
        <Card>
          <EmptyState icon={Users} title="No products with users" description="Connect Quantalog or Pexlora to see their users here." />
        </Card>
      ) : (
        shown.map((product) => (
          <Suspense key={`${product.key}:${query ?? ""}:${param(params, "cursor") ?? ""}`} fallback={<SectionSkeleton title={product.name} />}>
            <ProductUsersSection product={product} admin={admin} query={query} cursor={selected ? param(params, "cursor") : undefined} paged={Boolean(selected)} />
          </Suspense>
        ))
      )}
    </Stack>
  );
}
