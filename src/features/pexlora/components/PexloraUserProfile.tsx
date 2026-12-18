import { Grid, GridCol, Stack } from "@mantine/core";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { SectionLoader } from "@/components/feedback/SectionLoader";
import { Card } from "@/components/ui/Card";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { LinkedAccountsCard } from "@/features/customers/components/LinkedAccountsCard";
import { userActionsAllowed } from "@/features/customers/server/action-access";
import { loadUserDetail } from "@/features/customers/server/user-detail";
import { DangerZoneCard } from "@/features/customers/components/DangerZoneCard";
import { pexloraCopy } from "@/features/pexlora/copy";
import { PexloraFilesCard } from "@/features/pexlora/components/PexloraFilesCard";
import { PexloraLimitsForm } from "@/features/pexlora/components/PexloraLimitsForm";
import { PexloraPlanCard } from "@/features/pexlora/components/PexloraPlanCard";
import { PexloraRoleForm } from "@/features/pexlora/components/PexloraRoleForm";
import { PexloraUsageCard } from "@/features/pexlora/components/PexloraUsageCard";
import { PexloraUsageHistoryCard } from "@/features/pexlora/components/PexloraUsageHistoryCard";
import type { PxUsageRange } from "@/features/pexlora/usage-range";
import { PexloraUserHeader } from "@/features/pexlora/components/PexloraUserHeader";
import { pexloraExtrasAllowed } from "@/features/pexlora/server/access";
import { loadPxUser } from "@/features/pexlora/server/queries";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

type PexloraUserProfileProps = { product: ProductView; admin: CurrentAdmin; id: string; productNames: Record<string, string>; usageRange?: PxUsageRange };

export async function PexloraUserProfile({ product, admin, id, productNames, usageRange }: PexloraUserProfileProps) {
  const [result, detail] = await Promise.all([loadPxUser(admin, id), loadUserDetail(product, admin, id)]);
  if (!result.ok) {
    if (result.error === "not_found") notFound();
    return (
      <Card>
        <ConnectorNotice productName={product.name} productKey={product.key} message={result.message} />
      </Card>
    );
  }

  const { user, purchases, perks, defaults } = result.data;
  const allowed = userActionsAllowed(admin, product);
  const extras = pexloraExtrasAllowed(admin, product);
  const showDanger = allowed.live && (allowed.suspend || allowed.remove);

  return (
    <Stack gap="lg">
      <PexloraUserHeader user={user} lastActiveAt={detail.ok ? detail.detail.user.lastActiveAt : null} actions={<RefreshButton />} />
      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 8 }}>
          <Stack gap="lg">
            <PexloraUsageCard user={user} canReset={allowed.live && extras.limits} />
            <Suspense key={`usage-${usageRange ?? "all"}`} fallback={<SectionLoader title={pexloraCopy.historyTitle} />}>
              <PexloraUsageHistoryCard product={product} admin={admin} userId={id} range={usageRange} />
            </Suspense>
            <Suspense key={`files-${usageRange ?? "all"}`} fallback={<SectionLoader title={pexloraCopy.filesTitle} />}>
              <PexloraFilesCard product={product} admin={admin} userId={id} range={usageRange} />
            </Suspense>
            <PexloraLimitsForm user={user} defaults={defaults} readOnly={!allowed.live || !extras.limits} />
            <PexloraPlanCard user={user} perks={perks} purchases={purchases} />
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, lg: 4 }}>
          <Stack gap="lg">
            <PexloraRoleForm user={user} readOnly={!allowed.live || !extras.roles} />
            <LinkedAccountsCard accounts={detail.ok ? detail.linked : []} productNames={productNames} />
            {showDanger && (
              <DangerZoneCard
                productKey={product.key}
                user={user}
                lockedReason={user.owner || user.role === "super_admin" ? pexloraCopy.deleteLocked : null}
                canSuspend={allowed.suspend}
                canDelete={allowed.remove}
                deleteDescription={pexloraCopy.deleteDescription}
              />
            )}
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
