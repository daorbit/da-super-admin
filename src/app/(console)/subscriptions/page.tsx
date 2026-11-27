import type { PlatformSubscription } from "@da-orbit/platform-connector";
import type { Metadata } from "next";
import { routes } from "@/config/site";
import { BillingListShell } from "@/features/customers/components/BillingListShell";
import { SubscriptionsTable } from "@/features/customers/components/SubscriptionsTable";
import { pickStatus } from "@/features/customers/segments";
import { loadBillingSections } from "@/features/customers/server/billing-sections";
import { param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { fetchSubscriptions } from "@/server/connectors/products-api";
import { currentScope, productsFor, withinScope } from "@/server/products/scope";

export const metadata: Metadata = { title: "Subscriptions" };

const STATUSES = { active: "Active", past_due: "Payment failing", expired: "Expired" };

export default async function SubscriptionsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("subscriptions:read");
  const [params, products, scope] = await Promise.all([searchParams, productsFor(admin, "billing", "subscriptions:read"), currentScope(admin)]);
  const status = pickStatus(param(params, "status"), STATUSES);
  const cursor = param(params, "cursor");
  const { sections, paged } = await loadBillingSections<PlatformSubscription>(withinScope(products, scope), cursor, (product, page) =>
    fetchSubscriptions(product, admin, { status, ...page }),
  );

  return (
    <BillingListShell<PlatformSubscription>
      title="Subscriptions"
      description="Plans and passes, newest first."
      what="subscriptions"
      path={routes.subscriptions}
      scope={scope}
      sections={sections}
      paged={paged}
      statuses={STATUSES}
      status={status}
      cursor={cursor}
      emptyTitle="No subscriptions match"
    >
      {(items, productKey) => <SubscriptionsTable productKey={productKey} subscriptions={items} />}
    </BillingListShell>
  );
}
