import { Grid, GridCol, Stack } from "@mantine/core";
import { Building2, CreditCard, Mail, Receipt } from "lucide-react";
import { notFound } from "next/navigation";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FactsCard } from "@/components/ui/FactsCard";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { Stat, StatGroup } from "@/components/ui/Stat";
import uiClasses from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { actionUser } from "@/features/customers/action-user";
import { DangerZoneCard } from "@/features/customers/components/DangerZoneCard";
import { customersCopy } from "@/features/customers/copy";
import { LinkedAccountsCard } from "@/features/customers/components/LinkedAccountsCard";
import { PaymentsTable } from "@/features/customers/components/PaymentsTable";
import { PlanBadge } from "@/features/customers/components/PlanBadge";
import { ProfileHeader } from "@/features/customers/components/ProfileHeader";
import { SubscriptionsTable } from "@/features/customers/components/SubscriptionsTable";
import { WorkspacesTable } from "@/features/customers/components/WorkspacesTable";
import { paidTotals } from "@/features/customers/paid-total";
import { canEmailUsers, canGrantSiteSlots, userActionsAllowed } from "@/features/customers/server/action-access";
import { loadUserDetail } from "@/features/customers/server/user-detail";
import { QuantalogAccessCard } from "@/features/quantalog/components/QuantalogAccessCard";
import { QuantalogSecurityCard } from "@/features/quantalog/components/QuantalogSecurityCard";
import { remainingFacts, securityOf } from "@/features/quantalog/profile-facts";
import { formatDate, formatRelative } from "@/lib/format";
import { hrefWith } from "@/lib/search-params";
import { formatTotals } from "@/lib/money";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

const ROLE_LABELS: Record<string, string> = { user: "User", admin: "Admin", super_admin: "Super admin" };

type QuantalogUserProfileProps = { product: ProductView; admin: CurrentAdmin; id: string; productNames: Record<string, string> };

export async function QuantalogUserProfile({ product, admin, id, productNames }: QuantalogUserProfileProps) {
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
  const { user } = detail;
  const allowed = userActionsAllowed(admin, product);
  const security = securityOf(detail);
  const otherFacts = remainingFacts(detail.facts);
  const staff = user.role === "admin" || user.role === "super_admin";
  const paidOrders = detail.payments.filter((payment) => payment.status === "paid").length;

  return (
    <Stack gap="lg">
      <ProfileHeader
        user={user}
        actions={
          <>
            {canEmailUsers(admin, product) && (
              <ButtonLink href={hrefWith(routes.quantalog.email, { to: user.email })} variant="default" leftSection={<Mail size={15} />}>
                Send Email
              </ButtonLink>
            )}
            <RefreshButton />
          </>
        }
        facts={[
          { label: "Role", value: <Badge tone={staff ? "accent" : "neutral"}>{ROLE_LABELS[user.role] ?? user.role}</Badge> },
          { label: "Plan", value: <PlanBadge plan={user.plan} /> },
          { label: "Account type", value: user.audience === "internal" ? "Internal" : "External" },
          { label: "Joined", value: formatDate(user.createdAt) },
          { label: "Last active", value: formatRelative(user.lastActiveAt) },
        ]}
      />
      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 8 }}>
          <Stack gap="lg">
            <StatGroup label="Account summary">
              <Stat label="Paid to date" value={formatTotals(paidTotals(detail.payments))} detail={`${paidOrders} paid order${paidOrders === 1 ? "" : "s"}`} />
              <Stat label="Workspaces" value={detail.workspaces.length} />
              <Stat label="Subscriptions" value={detail.subscriptions.length} />
            </StatGroup>
            <Card id="workspaces" className={uiClasses.anchorTarget}>
              <CardHeader title="Workspaces" description="Owned and shared, with their plan and apps" />
              {detail.workspaces.length ? (
                <WorkspacesTable workspaces={detail.workspaces} productKey={product.key} canGrantSlots={canGrantSiteSlots(admin, product)} />
              ) : (
                <EmptyState icon={Building2} title="No workspaces" />
              )}
            </Card>
            <Card id="billing" className={uiClasses.anchorTarget}>
              <CardHeader title="Subscriptions" />
              {detail.subscriptions.length ? (
                <SubscriptionsTable productKey={product.key} subscriptions={detail.subscriptions} showOwner={false} />
              ) : (
                <EmptyState icon={CreditCard} title="No paid plan" description="Subscriptions show here once they upgrade a workspace." />
              )}
            </Card>
            <Card>
              <CardHeader title="Payments" description="The 50 most recent orders" />
              {detail.payments.length ? (
                <PaymentsTable productKey={product.key} payments={detail.payments} showCustomer={false} />
              ) : (
                <EmptyState icon={Receipt} title="No payments yet" />
              )}
            </Card>
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, lg: 4 }}>
          <Stack gap="lg">
            <QuantalogAccessCard productKey={product.key} user={user} canEdit={allowed.live && allowed.roles} />
            <QuantalogSecurityCard
              productKey={product.key}
              user={actionUser(user)}
              twoFactorOn={security.twoFactorOn}
              screenLockOn={security.screenLockOn}
              canReset={allowed.live && allowed.signInResets}
              canImpersonate={allowed.live && allowed.impersonate}
            />
            {otherFacts.length > 0 && <FactsCard title="Account details" facts={otherFacts} />}
            <LinkedAccountsCard accounts={linked} productNames={productNames} />
            {allowed.live && (allowed.suspend || allowed.remove) && (
              <DangerZoneCard
                productKey={product.key}
                user={user}
                lockedReason={staff ? "Admins can't be suspended or deleted here. Change their role to User first." : null}
                canSuspend={allowed.suspend}
                canDelete={allowed.remove}
                deleteDescription={customersCopy.deleteWithWorkspaces}
              />
            )}
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
