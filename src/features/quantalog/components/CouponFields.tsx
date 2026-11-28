"use client";

import { Checkbox, NumberInput, SimpleGrid, Stack, TextInput } from "@mantine/core";
import { DateField } from "@/components/forms/DateField";
import type { QlCoupon } from "@/features/quantalog/types";

export function CouponFields({ coupon }: { coupon?: QlCoupon }) {
  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="sm">
        <TextInput name="code" label="Code" defaultValue={coupon?.code} required data-autofocus description="Letters and numbers, shown in capitals" />
        <NumberInput
          name="percentOff"
          label="Discount"
          description="Off the plan price, 1 to 100"
          suffix="%"
          defaultValue={coupon?.percentOff ?? 10}
          min={1}
          max={100}
          allowNegative={false}
          allowDecimal={false}
        />
      </SimpleGrid>
      <DateField name="expiresAt" label="Ends on" description="Leave empty to keep it running" placeholder="No end date" defaultValue={coupon?.expiresAt} disablePast />
      <Checkbox name="active" label="Can be used" defaultChecked={coupon?.active ?? true} />
    </Stack>
  );
}
