"use client";

import { Group, Radio, RadioCard, RadioIndicator, SimpleGrid, Text } from "@mantine/core";
import { useState } from "react";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import classes from "@/components/ui/ui.module.css";
import { PRODUCT_STATUSES, STATUS_LABELS, type ProductStatus } from "@/config/products";
import { productsCopy } from "@/features/products/copy";
import { useAdminAction } from "@/hooks/useAdminAction";
import type { ActionState } from "@/lib/action-state";

const DESCRIPTIONS: Record<ProductStatus, string> = {
  active: "Customers use the product as usual.",
  maintenance: "Customers see a maintenance notice. Admin and health routes stay open.",
  disabled: "Sign-in and checkout are closed for customers.",
};

type ProductStatusControlProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  status: ProductStatus;
  canToggle: boolean;
};

export function ProductStatusControl({ action, status, canToggle }: ProductStatusControlProps) {
  const { submit } = useAdminAction(action);
  const [value, setValue] = useState<string>(status);

  return (
    <Card>
      <CardHeader title="Product status" description="Recorded now. Products start applying it once they read configuration from the console." />
      <form action={submit}>
        <HiddenFields values={{ status: value }} />
        <CardBody>
          <Radio.Group value={value} onChange={setValue} aria-label="Product status">
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
              {PRODUCT_STATUSES.map((option) => (
                <RadioCard key={option} value={option} disabled={!canToggle} className={classes.choice} p="md">
                  <Group gap="sm" wrap="nowrap" align="flex-start">
                    <RadioIndicator mt={2} />
                    <div>
                      <Text size="sm" fw={600}>
                        {STATUS_LABELS[option]}
                      </Text>
                      <Text size="xs" c="dimmed" mt={2}>
                        {DESCRIPTIONS[option]}
                      </Text>
                    </div>
                  </Group>
                </RadioCard>
              ))}
            </SimpleGrid>
          </Radio.Group>
        </CardBody>
        {canToggle && (
          <CardFooter note={productsCopy.statusNote}>
            <SubmitButton disabled={value === status}>Apply Status</SubmitButton>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
