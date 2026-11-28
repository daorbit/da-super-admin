import { Grid, GridCol, Group, Stack } from "@mantine/core";
import { notFound } from "next/navigation";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card } from "@/components/ui/Card";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { LinkedAccountsCard } from "@/features/customers/components/LinkedAccountsCard";
import { UserActionsMenu } from "@/features/customers/components/UserActionsMenu";
import { userActionsAllowed } from "@/features/customers/server/action-access";
import { loadUserDetail } from "@/features/customers/server/user-detail";
import { PexloraDeleteCard } from "@/features/pexlora/components/PexloraDeleteCard";
import { PexloraLimitsForm } from "@/features/pexlora/components/PexloraLimitsForm";
import { PexloraPlanCard } from "@/features/pexlora/components/PexloraPlanCard";
import { PexloraRoleForm } from "@/features/pexlora/components/PexloraRoleForm";
import { PexloraUsageCard } from "@/features/pexlora/components/PexloraUsageCard";
import { PexloraUserHeader } from "@/features/pexlora/components/PexloraUserHeader";
import { pexloraExtrasAllowed } from "@/features/pexlora/server/access";
import { loadPxUser } from "@/features/pexlora/server/queries";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

type PexloraUserProfileProps = { product: ProductView; admin: CurrentAdmin; id: string; productNames: Record<string, string> };

export async function PexloraUserProfile({ product, admin, id, productNames }: PexloraUserProfileProps) {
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
  const actionUser = { id: user.id, email: user.email, role: user.owner ? "super_admin" : user.role, status: user.status };

  return (
    <Stack gap="lg">
      <PexloraUserHeader
        user={user}
        actions={
          <Group gap="xs">
            <UserActionsMenu productKey={product.key} user={actionUser} allowed={{ ...allowed, remove: false }} />
            <RefreshButton />
          </Group>
        }
      />
      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 7 }}>
          <Stack gap="lg">
            <PexloraUsageCard user={user} canReset={allowed.live && extras.limits} />
            <PexloraLimitsForm user={user} defaults={defaults} readOnly={!allowed.live || !extras.limits} />
            <PexloraPlanCard user={user} perks={perks} purchases={purchases} />
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, lg: 5 }}>
          <Stack gap="lg">
            <PexloraRoleForm user={user} readOnly={!allowed.live || !extras.roles} />
            {allowed.live && allowed.remove && <PexloraDeleteCard productKey={product.key} user={user} />}
            <LinkedAccountsCard accounts={detail.ok ? detail.linked : []} productNames={productNames} />
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
