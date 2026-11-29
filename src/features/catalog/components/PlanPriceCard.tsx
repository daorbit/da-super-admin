"use client";

import { InputWrapper, NumberInput, SimpleGrid, Stack, Text } from "@mantine/core";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { catalogCopy } from "@/features/catalog/copy";
import { PlanVersionList } from "@/features/catalog/components/PlanVersionList";
import { savePlanPriceAction } from "@/features/catalog/server/actions";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";
import { formatMoney } from "@/lib/money";
import type { CatalogPlanView } from "@/server/catalog/catalog.types";

type PlanPriceCardProps = { productKey: string; plan: CatalogPlanView; canEdit: boolean };

export function PlanPriceCard({ productKey, plan, canEdit }: PlanPriceCardProps) {
  const { state, submit } = useAdminAction(savePlanPriceAction);

  return (
    <Card>
      <CardHeader
        title={plan.name}
        description={catalogCopy.access(plan.accessDays)}
        actions={
          <>
            {plan.featured && <Badge tone="accent">{catalogCopy.featured}</Badge>}
            <Badge tone="neutral">{catalogCopy.version(plan.version)}</Badge>
          </>
        }
      />
      <form action={submit}>
        <HiddenFields values={{ productKey, planKey: plan.key }} />
        <CardBody>
          <Stack gap="lg">
            <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="md">
              <NumberInput
                name="priceINR"
                label={catalogCopy.inr}
                prefix="₹"
                defaultValue={plan.prices.INR / 100}
                min={1}
                decimalScale={2}
                allowNegative={false}
                disabled={!canEdit}
                error={fieldError(state, "priceINR")}
              />
              <InputWrapper label={catalogCopy.usd} description={catalogCopy.usdNote}>
                <Text fz="lg" fw={600} className="tabular" mt={4}>
                  {formatMoney(plan.prices.USD, "USD")}
                </Text>
              </InputWrapper>
            </SimpleGrid>
            <PlanVersionList history={plan.history} />
          </Stack>
        </CardBody>
        {canEdit && (
          <CardFooter note={catalogCopy.saveNote}>
            <SubmitButton>{catalogCopy.savePrice}</SubmitButton>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
