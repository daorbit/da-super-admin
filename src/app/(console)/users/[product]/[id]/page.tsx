import { Grid, GridCol, Group, Stack, Text } from "@mantine/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { FactsCard } from "@/features/customers/components/FactsCard";
import { LinkedAccountsCard } from "@/features/customers/components/LinkedAccountsCard";
import { PaymentsTable } from "@/features/customers/components/PaymentsTable";
import { PlanBadge } from "@/features/customers/components/PlanBadge";
import { SubscriptionsTable } from "@/features/customers/components/SubscriptionsTable";
import { WorkspacesTable } from "@/features/customers/components/WorkspacesTable";
import { formatDate, formatRelative } from "@/lib/format";
import { recordAudit } from "@/server/audit/record";
import { requirePermission } from "@/server/auth/current-admin";
import { fetchUser } from "@/server/connectors/products-api";
import { linkedAccounts, syncAccounts } from "@/server/identity/linking";
import { listProducts } from "@/server/products/products.service";
import { can } from "@/server/rbac/access";
import { requestContext } from "@/server/request-context";

export const metadata: Metadata = { title: "User" };

function EmptyRow({ children }: { children: string }) {
  return (
    <Text size="sm" c="dimmed" p="md">
      {children}
    </Text>
  );
}

export default async function UserPage({ params }: { params: Promise<{ product: string; id: string }> }) {
  const { product: productKey, id: rawId } = await params;
  const id = decodeURIComponent(rawId);
  const admin = await requirePermission("users:read", productKey);
  const products = await listProducts();
  const product = products.find((entry) => entry.key === productKey);
  if (!product) notFound();

  const result = await fetchUser(product, admin, id);
  if (!result.ok) {
    if (result.error === "not_found") notFound();
    return (
      <Card>
        <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
      </Card>
    );
  }

  const detail = result.data;
  await syncAccounts(product.key, [detail.user]);
  const [linked, context] = await Promise.all([linkedAccounts(product.key, detail.user.id), requestContext()]);
  after(() =>
    recordAudit({
      actor: { type: "admin", id: admin.id, email: admin.email },
      action: "customer.viewed",
      product: product.key,
      target: { kind: "user", id: detail.user.id, label: detail.user.email },
      context,
    }).catch((error) => console.error("audit write failed", error)),
  );

  const productNames = Object.fromEntries(products.map((entry) => [entry.key, entry.name]));
  const visibleLinks = linked
    .filter((account) => can(admin.access, "users:read", account.productKey))
    .map((account) => ({
      productKey: account.productKey,
      externalId: account.externalId,
      planName: account.planName,
      lastActiveAt: account.lastActiveAt ? account.lastActiveAt.toISOString() : null,
    }));

  return (
    <Stack gap="lg">
      <PageHeader
        title={detail.user.name || detail.user.email}
        description={
          <Group gap="xs">
            <Text size="sm" c="dimmed">
              {detail.user.email}
            </Text>
            <Badge>{product.name}</Badge>
            <PlanBadge plan={detail.user.plan} />
            <Text size="sm" c="dimmed">
              Joined {formatDate(detail.user.createdAt)} · active {formatRelative(detail.user.lastActiveAt)}
            </Text>
          </Group>
        }
      />
      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 8 }}>
          <Stack gap="lg">
            {detail.workspaces.length > 0 && (
              <Card>
                <CardHeader title="Workspaces" description={`${detail.workspaces.length} workspace${detail.workspaces.length === 1 ? "" : "s"}`} />
                <WorkspacesTable workspaces={detail.workspaces} />
              </Card>
            )}
            <Card>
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
            <LinkedAccountsCard accounts={visibleLinks} productNames={productNames} />
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
