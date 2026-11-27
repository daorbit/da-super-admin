import { Stack } from "@mantine/core";
import { ArrowUpRight, Users } from "lucide-react";
import { after } from "next/server";
import { CursorPager } from "@/components/data/CursorPager";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { routes } from "@/config/site";
import { UsersTable } from "@/features/customers/components/UsersTable";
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
};

export async function ProductUsersSection({ product, admin, query, cursor, paged }: ProductUsersSectionProps) {
  const result = await fetchUsers(product, admin, { q: query, cursor, limit: paged ? 25 : 8 });
  if (result.ok) after(() => syncAccounts(product.key, result.data.items).catch((error) => console.error("account sync failed", error)));

  const base = { q: query, product: product.key };
  return (
    <Stack gap="sm">
      <Card>
        <CardHeader
          title={product.name}
          actions={
            !paged &&
            result.ok &&
            result.data.nextCursor && (
              <ButtonLink href={hrefWith(routes.users, base)} variant="subtle" color="gray" size="compact-xs" rightSection={<ArrowUpRight size={13} />}>
                See All
              </ButtonLink>
            )
          }
        />
        {!result.ok ? (
          <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
        ) : result.data.items.length ? (
          <UsersTable productKey={product.key} users={result.data.items} />
        ) : (
          <EmptyState icon={Users} title={query ? "No matching users" : "No users yet"} />
        )}
      </Card>
      {paged && result.ok && (
        <CursorPager
          onFirstPage={!cursor}
          firstHref={hrefWith(routes.users, base)}
          nextHref={result.data.nextCursor ? hrefWith(routes.users, { ...base, cursor: result.data.nextCursor }) : null}
        />
      )}
    </Stack>
  );
}
