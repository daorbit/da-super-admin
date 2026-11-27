import { Group, Stack } from "@mantine/core";
import { Users } from "lucide-react";
import { after } from "next/server";
import { CursorPager } from "@/components/data/CursorPager";
import { ScopeButton } from "@/components/data/ScopeButton";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductMark } from "@/components/ui/ProductMark";
import { routes } from "@/config/site";
import { UserRowActions } from "@/features/customers/components/UserRowActions";
import { UsersTable } from "@/features/customers/components/UsersTable";
import { canEmailUsers, userActionsAllowed } from "@/features/customers/server/action-access";
import { hrefWith } from "@/lib/search-params";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import { fetchUsers } from "@/server/connectors/products-api";
import { syncAccounts } from "@/server/identity/linking";
import type { ProductView } from "@/server/products/products.service";

type ProductUsersSectionProps = {
  product: ProductView;
  admin: CurrentAdmin;
  query?: string;
  cursor?: string;
  paged: boolean;
  selectedId?: string;
};

export async function ProductUsersSection({ product, admin, query, cursor, paged, selectedId }: ProductUsersSectionProps) {
  const result = await fetchUsers(product, admin, { q: query, cursor, limit: paged ? 25 : 8 });
  if (result.ok) after(() => syncAccounts(product.key, result.data.items).catch((error) => console.error("account sync failed", error)));
  const allowed = userActionsAllowed(admin, product);
  const emailing = canEmailUsers(admin, product);
  const peekHref = (user: { id: string }) => hrefWith(routes.users, { q: query, cursor, user: user.id, from: product.key });

  return (
    <Stack gap="sm">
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
              result.data.nextCursor && (
                <ScopeButton scopeKey={product.key} variant="subtle" color="gray" size="compact-xs">
                  See All
                </ScopeButton>
              )
            }
          />
        )}
        {!result.ok ? (
          <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
        ) : result.data.items.length ? (
          <UsersTable
            users={result.data.items}
            selectedId={selectedId}
            hrefFor={peekHref}
            renderActions={(user) => (
              <UserRowActions
                productKey={product.key}
                user={{ id: user.id, email: user.email, role: user.role, status: user.status }}
                allowed={allowed}
                links={{
                  view: peekHref(user),
                  billing: `${routes.user(product.key, user.id)}#billing`,
                  email: emailing ? hrefWith(routes.quantalog.email, { to: user.email }) : undefined,
                }}
              />
            )}
          />
        ) : (
          <EmptyState icon={Users} title={query ? "No matching users" : "No users yet"} />
        )}
      </Card>
      {paged && result.ok && (
        <CursorPager
          onFirstPage={!cursor}
          firstHref={hrefWith(routes.users, { q: query })}
          nextHref={result.data.nextCursor ? hrefWith(routes.users, { q: query, cursor: result.data.nextCursor }) : null}
        />
      )}
    </Stack>
  );
}
