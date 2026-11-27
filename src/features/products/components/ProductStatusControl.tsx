"use client";

import { Badge, Group, Paper, Stack, Text } from "@mantine/core";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PRODUCT_STATUSES, STATUS_LABELS, type ProductStatus } from "@/config/products";
import classes from "@/features/products/components/products.module.css";
import { useAdminAction } from "@/hooks/useAdminAction";
import type { ActionState } from "@/lib/action-state";

const DESCRIPTIONS: Record<ProductStatus, string> = {
  active: "Running normally.",
  maintenance: "Shows a maintenance notice. Admin and health routes stay open.",
  disabled: "Switched off for customers.",
};

type ProductStatusControlProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  status: ProductStatus;
  canToggle: boolean;
};

export function ProductStatusControl({ action, status, canToggle }: ProductStatusControlProps) {
  const { submit } = useAdminAction(action);

  return (
    <Card>
      <CardHeader title="Status" description="Recorded now. Products start applying it once they read configuration (phase 4)." />
      <CardBody>
        <Stack gap="xs">
          {PRODUCT_STATUSES.map((option) => {
            const current = option === status;
            return (
              <Paper key={option} p="sm" className={classes.option} mod={{ current }}>
                <form action={submit}>
                  <HiddenFields values={{ status: option }} />
                  <Group justify="space-between" wrap="nowrap">
                    <div>
                      <Text size="sm" fw={500}>
                        {STATUS_LABELS[option]}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {DESCRIPTIONS[option]}
                      </Text>
                    </div>
                    {current ? (
                      <Badge>Current</Badge>
                    ) : (
                      canToggle && (
                        <SubmitButton variant="default" size="xs">
                          Switch
                        </SubmitButton>
                      )
                    )}
                  </Group>
                </form>
              </Paper>
            );
          })}
        </Stack>
      </CardBody>
    </Card>
  );
}
