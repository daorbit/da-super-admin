import { Group, Stack } from "@mantine/core";
import { Users } from "lucide-react";
import { PageNumbers } from "@/components/data/PageNumbers";
import { ScopeButton } from "@/components/data/ScopeButton";
import { SegmentLinks } from "@/components/data/SegmentLinks";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductMark } from "@/components/ui/ProductMark";
import { routes } from "@/config/site";
import { ActionsOffNotice } from "@/features/customers/components/ActionsOffNotice";
import { canEmailUsers, userActionsAllowed } from "@/features/customers/server/action-access";
import { ALL_STATUSES, paramSegments } from "@/features/customers/segments";
import { QuantalogUsersTable } from "@/features/quantalog/components/QuantalogUsersTable";
import { loadQlUsers } from "@/features/quantalog/server/queries";
import { hrefWith } from "@/lib/search-params";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

export type QlUserFilters = { q?: string; audience?: string; role?: string; page: number };

type QuantalogUsersSectionProps = { product: ProductView; admin: CurrentAdmin; filters: QlUserFilters; paged: boolean; selectedId?: string };

const AUDIENCES = { internal: "Internal", external: "External" };
const ROLES = { user: "Users", admin: "Admins" };

export async function QuantalogUsersSection({ product, admin, filters, paged, selectedId }: QuantalogUsersSectionProps) {
  const page = paged ? filters.page : 1;
  const result = await loadQlUsers(admin, { q: filters.q, audience: filters.audience, role: filters.role, page });
  const allowed = userActionsAllowed(admin, product);
  const emailing = canEmailUsers(admin, product);
  const keep = { q: filters.q, audience: filters.audience, role: filters.role };
  const pageParam = page > 1 ? String(page) : undefined;

  return (
    <Stack gap="sm">
      {!allowed.live && <ActionsOffNotice product={product} />}
      {paged && (
        <Group gap="sm" wrap="wrap">
          <SegmentLinks label="Type" active={filters.audience ?? ALL_STATUSES} segments={paramSegments(routes.users, "audience", AUDIENCES, { q: filters.q, role: filters.role })} />
          <SegmentLinks label="Role" active={filters.role ?? ALL_STATUSES} segments={paramSegments(routes.users, "role", ROLES, { q: filters.q, audience: filters.audience })} />
        </Group>
      )}
      <Card>
        {!paged && (
          <CardHeader
            title={
              <Group gap="xs" wrap="nowrap">
                <ProductMark productKey={product.key} name={product.name} />
                {product.name}
              </Group>
            }
            actions={
              result.ok &&
              result.data.pages > 1 && (
                <ScopeButton scopeKey={product.key} variant="subtle" color="gray" size="compact-xs">
                  See All
                </ScopeButton>
              )
            }
          />
        )}
        {!result.ok ? (
          <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
        ) : result.data.users.length === 0 ? (
          <EmptyState icon={Users} title={filters.q ? "No matching users" : "No users here"} />
        ) : (
          <QuantalogUsersTable
            productKey={product.key}
            users={result.data.users}
            selectedId={selectedId}
            allowed={allowed}
            linksFor={(user) => ({
              view: hrefWith(routes.users, { ...keep, page: pageParam, user: user.id, from: product.key }),
              billing: `${routes.user(product.key, user.id)}#billing`,
              email: emailing ? hrefWith(routes.quantalog.email, { to: user.email }) : undefined,
            })}
          />
        )}
      </Card>
      {paged && result.ok && <PageNumbers path={routes.users} params={keep} page={result.data.page} pages={result.data.pages} total={result.data.total} label="people" />}
    </Stack>
  );
}
