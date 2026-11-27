"use client";

import { NumberInput } from "@mantine/core";

export function DemoLimitFields({ limit, disabled }: { limit: number; disabled: boolean }) {
  return (
    <NumberInput
      name="limit"
      label="Demo sessions per address, per day"
      description="Visitors over the limit are asked to sign up instead."
      defaultValue={limit}
      min={1}
      max={10000}
      allowNegative={false}
      allowDecimal={false}
      disabled={disabled}
      maw={320}
    />
  );
}
