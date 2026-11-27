import type { PlatformPayment } from "@da-orbit/platform-connector";
import type { Metadata } from "next";
import { routes } from "@/config/site";
import { BillingListShell } from "@/features/customers/components/BillingListShell";
import { PaymentsTable } from "@/features/customers/components/PaymentsTable";
import { pickStatus } from "@/features/customers/segments";
import { loadBillingSections } from "@/features/customers/server/billing-sections";
import { param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { fetchPayments } from "@/server/connectors/products-api";
import { currentScope, productsFor, withinScope } from "@/server/products/scope";

export const metadata: Metadata = { title: "Payments" };

const STATUSES = { paid: "Paid", failed: "Failed", created: "Started", refunded: "Refunded" };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("payments:read");
  const [params, products, scope] = await Promise.all([searchParams, productsFor(admin, "payments", "payments:read"), currentScope(admin)]);
  const status = pickStatus(param(params, "status"), STATUSES);
  const cursor = param(params, "cursor");
  const { sections, paged } = await loadBillingSections<PlatformPayment>(withinScope(products, scope), cursor, (product, page) =>
    fetchPayments(product, admin, { status, ...page }),
  );

  return (
    <BillingListShell<PlatformPayment>
      title="Payments"
      description="Orders taken by each product, newest first. Money collected through customers' own forms isn't included."
      what="payments"
      path={routes.payments}
      scope={scope}
      sections={sections}
      paged={paged}
      statuses={STATUSES}
      status={status}
      cursor={cursor}
      emptyTitle="No payments match"
    >
      {(items, productKey) => <PaymentsTable productKey={productKey} payments={items} />}
    </BillingListShell>
  );
}
