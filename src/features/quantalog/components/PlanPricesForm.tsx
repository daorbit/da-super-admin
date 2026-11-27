"use client";

import { NumberInput, SimpleGrid, Text } from "@mantine/core";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { savePlanPricesAction } from "@/features/quantalog/server/actions";
import type { QlPlan } from "@/features/quantalog/types";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";

const FIELDS = [
  { name: "monthlyINR", label: "Monthly, INR", prefix: "₹", pick: (plan: QlPlan) => plan.priceMonthly.INR },
  { name: "monthlyUSD", label: "Monthly, USD", prefix: "$", pick: (plan: QlPlan) => plan.priceMonthly.USD },
  { name: "yearlyINR", label: "Yearly, INR", prefix: "₹", pick: (plan: QlPlan) => plan.priceYearly.INR },
  { name: "yearlyUSD", label: "Yearly, USD", prefix: "$", pick: (plan: QlPlan) => plan.priceYearly.USD },
] as const;

export function PlanPricesForm({ plan, canEdit }: { plan: QlPlan; canEdit: boolean }) {
  const { state, submit } = useAdminAction(savePlanPricesAction);

  return (
    <Card>
      <CardHeader title={plan.name} description={plan.description} />
      <form action={submit}>
        <HiddenFields values={{ slug: plan.slug }} />
        <CardBody>
          <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing="md">
            {FIELDS.map((field) => (
              <NumberInput
                key={field.name}
                name={field.name}
                label={field.label}
                prefix={field.prefix}
                defaultValue={field.pick(plan)}
                min={0}
                decimalScale={2}
                allowNegative={false}
                disabled={!canEdit}
                error={fieldError(state, field.name)}
              />
            ))}
          </SimpleGrid>
          {plan.slug === "free" && (
            <Text size="xs" c="dimmed" mt="sm">
              The free plan normally stays at 0.
            </Text>
          )}
        </CardBody>
        {canEdit && (
          <CardFooter note="Takes effect for new checkouts straight away.">
            <SubmitButton>Save Prices</SubmitButton>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
