import { SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { RefreshCw, Tags, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { CatalogStats } from "@/features/catalog/components/CatalogStats";
import { PlanPriceCard } from "@/features/catalog/components/PlanPriceCard";
import { PromotionCard } from "@/features/catalog/components/PromotionCard";
import { ReleaseHistory } from "@/features/catalog/components/ReleaseHistory";
import { catalogCopy } from "@/features/catalog/copy";
import { syncFxAction } from "@/features/catalog/server/actions";
import { loadCatalog } from "@/features/catalog/server/queries";
import { requirePermission } from "@/server/auth/current-admin";
import { PEXLORA_KEY } from "@/server/connectors/product-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: catalogCopy.title };

const PRODUCT = "pexlora" as const;

export default async function PexloraPlansPage() {
  const admin = await requirePermission("plans:read", PEXLORA_KEY);
  const result = await loadCatalog(PRODUCT);
  const canEditPrices = can(admin.access, "plans:edit", PEXLORA_KEY);
  const canEditOffers = can(admin.access, "promotions:edit", PEXLORA_KEY);
  const canPublish = can(admin.access, "plans:publish", PEXLORA_KEY);

  return (
    <Stack gap="lg">
      <PageHeader
        refreshable
        title={catalogCopy.title}
        description={catalogCopy.description}
        actions={
          canPublish &&
          result.ok && (
            <ConfirmActionButton
              action={syncFxAction}
              values={{ productKey: PRODUCT }}
              label={catalogCopy.reprice}
              icon={<RefreshCw size={14} />}
              size="sm"
              title={catalogCopy.repriceTitle}
              description={catalogCopy.repriceDescription}
              confirmLabel={catalogCopy.repriceConfirm}
            />
          )
        }
      />
      {!result.ok ? (
        <Card>
          <EmptyState icon={TriangleAlert} title={result.message} />
        </Card>
      ) : !result.data.plans.length ? (
        <Card>
          <EmptyState icon={Tags} title={catalogCopy.notImported} />
        </Card>
      ) : (
        <>
          <CatalogStats fx={result.data.fx} latest={result.data.releases[0]} />
          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
            {result.data.plans.map((plan) => (
              <PlanPriceCard key={plan.key} productKey={PRODUCT} plan={plan} canEdit={canEditPrices} />
            ))}
          </SimpleGrid>
          <Stack gap="xs">
            <Title order={2}>{catalogCopy.offersTitle}</Title>
            <Text size="sm" c="dimmed">
              {catalogCopy.offersDescription}
            </Text>
          </Stack>
          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
            {result.data.promotions.map((promotion) => (
              <PromotionCard key={promotion.key} productKey={PRODUCT} promotion={promotion} canEdit={canEditOffers} />
            ))}
            {canEditOffers && <PromotionCard productKey={PRODUCT} canEdit />}
          </SimpleGrid>
          <ReleaseHistory releases={result.data.releases} />
        </>
      )}
    </Stack>
  );
}
