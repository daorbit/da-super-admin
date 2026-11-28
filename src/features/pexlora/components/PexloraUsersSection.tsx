import { Group, Stack } from "@mantine/core";
import { Users } from "lucide-react";
import { PageNumbers } from "@/components/data/PageNumbers";
import { ScopeButton } from "@/components/data/ScopeButton";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductMark } from "@/components/ui/ProductMark";
import { routes } from "@/config/site";
import { ActionsOffNotice } from "@/features/customers/components/ActionsOffNotice";
import { userActionsAllowed } from "@/features/customers/server/action-access";
import { PexloraUsersTable } from "@/features/pexlora/components/PexloraUsersTable";
import { pexloraExtrasAllowed } from "@/features/pexlora/server/access";
import { loadPxUsers } from "@/features/pexlora/server/queries";
import { hrefWith } from "@/lib/search-params";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

type PexloraUsersSectionProps = { product: ProductView; admin: CurrentAdmin; query?: string; page: number; paged: boolean; selectedId?: string };

export async function PexloraUsersSection({ product, admin, query, page, paged, selectedId }: PexloraUsersSectionProps) {
  const current = paged ? page : 1;
  const result = await loadPxUsers(admin, { q: query, page: current });
  const allowed = userActionsAllowed(admin, product);
  const extras = pexloraExtrasAllowed(admin, product);
  const pageParam = current > 1 ? String(current) : undefined;

  return (
    <Stack gap="sm">
      {!allowed.live && <ActionsOffNotice product={product} />}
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
              result.data.pageCount > 1 && (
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
          <EmptyState icon={Users} title={query ? "No matching users" : "No users yet"} />
        ) : (
          <PexloraUsersTable
            productKey={product.key}
            users={result.data.users}
            selectedId={selectedId}
            allowed={allowed}
            extras={extras}
            linksFor={(user) => ({
              view: hrefWith(routes.users, { q: query, page: pageParam, user: user.id, from: product.key }),
              billing: `${routes.user(product.key, user.id)}#billing`,
            })}
          />
        )}
      </Card>
      {paged && result.ok && <PageNumbers path={routes.users} params={{ q: query }} page={result.data.page} pages={result.data.pageCount} total={result.data.total} label="people" />}
    </Stack>
  );
}
