import type { PlatformSubscription } from "@da-orbit/platform-connector";
import type { Metadata } from "next";
import { routes } from "@/config/site";
import { BillingListShell } from "@/features/customers/components/BillingListShell";
import { SubscriptionsTable } from "@/features/customers/components/SubscriptionsTable";
import { pickStatus } from "@/features/customers/segments";
import { param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { fetchSubscriptions } from "@/server/connectors/products-api";
import { pickProduct, productsFor } from "@/server/products/scope";

export const metadata: Metadata = { title: "Subscriptions" };

const STATUSES = { active: "Active", past_due: "Payment failing", expired: "Expired" };

export default async function SubscriptionsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("subscriptions:read");
  const [params, products] = await Promise.all([searchParams, productsFor(admin, "billing", "subscriptions:read")]);
  const product = pickProduct(products, param(params, "product"));
  const status = pickStatus(param(params, "status"), STATUSES);
  const cursor = param(params, "cursor");
  const result = product ? await fetchSubscriptions(product, admin, { status, cursor }) : null;

  return (
    <BillingListShell<PlatformSubscription>
      title="Subscriptions"
      description="Plans and passes in each product, newest first."
      path={routes.subscriptions}
      products={products}
      product={product}
      statuses={STATUSES}
      status={status}
      cursor={cursor}
      result={result}
      emptyTitle="No subscriptions match"
    >
      {(items) => <SubscriptionsTable productKey={product?.key ?? ""} subscriptions={items} />}
    </BillingListShell>
  );
}
