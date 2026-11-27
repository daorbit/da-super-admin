import type { PlatformPayment } from "@da-orbit/platform-connector";
import type { Metadata } from "next";
import { routes } from "@/config/site";
import { BillingListShell } from "@/features/customers/components/BillingListShell";
import { PaymentsTable } from "@/features/customers/components/PaymentsTable";
import { pickStatus } from "@/features/customers/segments";
import { param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { fetchPayments } from "@/server/connectors/products-api";
import { pickProduct, productsFor } from "@/server/products/scope";

export const metadata: Metadata = { title: "Payments" };

const STATUSES = { paid: "Paid", failed: "Failed", created: "Started", refunded: "Refunded" };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("payments:read");
  const [params, products] = await Promise.all([searchParams, productsFor(admin, "payments", "payments:read")]);
  const product = pickProduct(products, param(params, "product"));
  const status = pickStatus(param(params, "status"), STATUSES);
  const cursor = param(params, "cursor");
  const result = product ? await fetchPayments(product, admin, { status, cursor }) : null;

  return (
    <BillingListShell<PlatformPayment>
      title="Payments"
      description="Orders taken by each product, newest first. Money collected through customers' own forms isn't included."
      path={routes.payments}
      products={products}
      product={product}
      statuses={STATUSES}
      status={status}
      cursor={cursor}
      result={result}
      emptyTitle="No payments match"
    >
      {(items) => <PaymentsTable productKey={product?.key ?? ""} payments={items} />}
    </BillingListShell>
  );
}
