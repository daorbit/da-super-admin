import { Stack } from "@mantine/core";
import { Users } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { OutOfScopeNotice } from "@/components/feedback/OutOfScopeNotice";
import { SectionLoader } from "@/components/feedback/SectionLoader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductUsersSection } from "@/features/customers/components/ProductUsersSection";
import { UserSearchForm } from "@/features/customers/components/UserSearchForm";
import { supportsActions } from "@/features/customers/server/action-access";
import { QuantalogUsersSection, type QlUserFilters } from "@/features/quantalog/components/QuantalogUsersSection";
import { QL_USER_AUDIENCES, QL_USER_ROLES } from "@/features/quantalog/types";
import { param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { PEXLORA_KEY, QUANTALOG_KEY } from "@/server/connectors/product-admin";
import { PexloraUsersSection } from "@/features/pexlora/components/PexloraUsersSection";
import { currentScope, productsFor, withinScope } from "@/server/products/scope";

export const metadata: Metadata = { title: "Users" };

function pick<T extends string>(value: string | undefined, allowed: readonly T[]): T | undefined {
  return allowed.find((entry) => entry === value);
}

export default async function UsersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("users:read");
  const [params, products, scope] = await Promise.all([searchParams, productsFor(admin, "users", "users:read"), currentScope(admin)]);
  const query = param(params, "q")?.slice(0, 100);
  const shown = withinScope(products, scope);
  const paged = shown.length === 1;
  const cursor = paged ? param(params, "cursor") : undefined;
  const filters: QlUserFilters = {
    q: query,
    audience: pick(param(params, "audience"), QL_USER_AUDIENCES),
    role: pick(param(params, "role"), QL_USER_ROLES),
    page: Math.max(1, Number(param(params, "page")) || 1),
  };

  const list =
    shown.length === 0 ? (
      scope ? (
        <OutOfScopeNotice product={scope} what="user accounts" />
      ) : (
        <Card>
          <EmptyState icon={Users} title="No products with users" description="Connect Quantalog or Pexlora to see their users here." />
        </Card>
      )
    ) : (
      shown.map((product) => (
        <Suspense key={`${product.key}:${JSON.stringify(filters)}:${cursor ?? ""}`} fallback={<SectionLoader title={product.name} />}>
          {product.key === QUANTALOG_KEY ? (
            <QuantalogUsersSection product={product} admin={admin} filters={filters} paged={paged} />
          ) : product.key === PEXLORA_KEY && supportsActions(product) ? (
            <PexloraUsersSection product={product} admin={admin} query={query} page={filters.page} paged={paged} />
          ) : (
            <ProductUsersSection product={product} admin={admin} query={query} cursor={cursor} paged={paged} />
          )}
        </Suspense>
      ))
    );

  return (
    <Stack gap="lg">
      <PageHeader refreshable title="Users" description="People with accounts in each product. Accounts with the same verified email are linked automatically." />
      <UserSearchForm query={query} />
      {list}
    </Stack>
  );
}
