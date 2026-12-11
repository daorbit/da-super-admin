import { Grid, GridCol, Group, Stack, Text } from "@mantine/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card, CardHeader } from "@/components/ui/Card";
import { FactsCard } from "@/components/ui/FactsCard";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { Stat, StatGroup } from "@/components/ui/Stat";
import classes from "@/components/ui/ui.module.css";
import { LinkedAccountsCard } from "@/features/customers/components/LinkedAccountsCard";
import { PaymentsTable } from "@/features/customers/components/PaymentsTable";
import { SubscriptionsTable } from "@/features/customers/components/SubscriptionsTable";
import { actionUser } from "@/features/customers/action-user";
import { ImpersonateButton } from "@/features/customers/components/ImpersonateButton";
import { UserActionsMenu } from "@/features/customers/components/UserActionsMenu";
import { UserIdentity } from "@/features/customers/components/UserIdentity";
import { canGrantSiteSlots, supportsActions, userActionsAllowed } from "@/features/customers/server/action-access";
import { WorkspacesTable } from "@/features/customers/components/WorkspacesTable";
import { paidTotals } from "@/features/customers/paid-total";
import { loadUserDetail } from "@/features/customers/server/user-detail";
import { PexloraUserProfile } from "@/features/pexlora/components/PexloraUserProfile";
import { PX_USAGE_PARAM, pickUsageRange } from "@/features/pexlora/usage-range";
import { param, type SearchParams } from "@/lib/search-params";
import { QuantalogUserProfile } from "@/features/quantalog/components/QuantalogUserProfile";
import { PEXLORA_KEY, QUANTALOG_KEY } from "@/server/connectors/product-admin";
import { formatDate, formatRelative } from "@/lib/format";
import { formatTotals } from "@/lib/money";
import { requirePermission } from "@/server/auth/current-admin";
import { cachedProducts } from "@/server/products/cached";

export const metadata: Metadata = { title: "User" };

function EmptyRow({ children }: { children: string }) {
  return (
    <Text size="sm" c="dimmed" p="md">
      {children}
    </Text>
  );
}

type UserPageProps = { params: Promise<{ product: string; id: string }>; searchParams: Promise<SearchParams> };

export default async function UserPage({ params, searchParams }: UserPageProps) {
  const [{ product: productKey, id: rawId }, query] = await Promise.all([params, searchParams]);
  const id = decodeURIComponent(rawId);
  const admin = await requirePermission("users:read", productKey);
  const products = await cachedProducts();
  const product = products.find((entry) => entry.key === productKey);
  if (!product) notFound();
  const productNames = Object.fromEntries(products.map((entry) => [entry.key, entry.name]));

  if (product.key === PEXLORA_KEY && supportsActions(product)) {
    const usageRange = pickUsageRange(param(query, PX_USAGE_PARAM));
    return <PexloraUserProfile product={product} admin={admin} id={id} productNames={productNames} usageRange={usageRange} />;
  }
  if (product.key === QUANTALOG_KEY) return <QuantalogUserProfile product={product} admin={admin} id={id} productNames={productNames} />;

  const load = await loadUserDetail(product, admin, id);
  if (!load.ok) {
    if (load.result.error === "not_found") notFound();
    return (
      <Card>
        <ConnectorNotice productName={product.name} productKey={product.key} message={load.result.message} />
      </Card>
    );
  }

  const { detail, linked } = load;
  const allowed = userActionsAllowed(admin, product);
  const paidPayments = detail.payments.filter((payment) => payment.status === "paid").length;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start" gap="md" wrap="wrap">
        <UserIdentity user={detail.user} product={product} />
        <Group gap="xs">
          {allowed.impersonate && <ImpersonateButton productKey={product.key} user={actionUser(detail.user)} disabled={!allowed.live} />}
          <UserActionsMenu productKey={product.key} user={actionUser(detail.user)} allowed={allowed} />
          <RefreshButton />
        </Group>
      </Group>

      <StatGroup label="Account summary">
        <Stat label="Joined" value={formatDate(detail.user.createdAt)} />
        <Stat label="Last active" value={formatRelative(detail.user.lastActiveAt)} />
        <Stat label="Paid to date" value={formatTotals(paidTotals(detail.payments))} detail={`${paidPayments} paid order${paidPayments === 1 ? "" : "s"}`} />
        <Stat label={detail.workspaces.length ? "Workspaces" : "Subscriptions"} value={detail.workspaces.length || detail.subscriptions.length} />
      </StatGroup>

      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 8 }}>
          <Stack gap="lg">
            {detail.workspaces.length > 0 && (
              <Card id="workspaces" className={classes.anchorTarget}>
                <CardHeader title="Workspaces" description={`${detail.workspaces.length} workspace${detail.workspaces.length === 1 ? "" : "s"}`} />
                <WorkspacesTable workspaces={detail.workspaces} productKey={product.key} canGrantSlots={canGrantSiteSlots(admin, product)} />
              </Card>
            )}
            <Card id="billing" className={classes.anchorTarget}>
              <CardHeader title="Subscriptions" />
              {detail.subscriptions.length ? (
                <SubscriptionsTable productKey={product.key} subscriptions={detail.subscriptions} showOwner={false} />
              ) : (
                <EmptyRow>No paid plan.</EmptyRow>
              )}
            </Card>
            <Card>
              <CardHeader title="Payments" description="The 50 most recent orders." />
              {detail.payments.length ? <PaymentsTable productKey={product.key} payments={detail.payments} showCustomer={false} /> : <EmptyRow>No payments.</EmptyRow>}
            </Card>
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, lg: 4 }}>
          <Stack gap="lg">
            <FactsCard title="Account" facts={[{ label: "User ID", value: detail.user.id }, { label: "Role", value: detail.user.role }, ...detail.facts]} />
            <LinkedAccountsCard accounts={linked} productNames={productNames} />
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
