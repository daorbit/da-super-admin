"use client";

import { Checkbox, NumberInput, SimpleGrid, Stack, TextInput } from "@mantine/core";
import type { QlCoupon } from "@/features/quantalog/types";

export function CouponFields({ coupon }: { coupon?: QlCoupon }) {
  return (
    <Stack gap="sm">
      <SimpleGrid cols={2} spacing="sm">
        <TextInput name="code" label="Code" defaultValue={coupon?.code} required data-autofocus description="Letters and numbers, shown in capitals" />
        <NumberInput name="percentOff" label="Discount" suffix="%" defaultValue={coupon?.percentOff ?? 10} min={1} max={100} allowNegative={false} allowDecimal={false} />
      </SimpleGrid>
      <TextInput name="expiresAt" type="date" label="Ends on" description="Leave empty to keep it running" defaultValue={coupon?.expiresAt ? coupon.expiresAt.slice(0, 10) : ""} />
      <Checkbox name="active" label="Can be used" defaultChecked={coupon?.active ?? true} />
    </Stack>
  );
}
