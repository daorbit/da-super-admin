"use client";

import { NumberInput, Select, SimpleGrid, Switch } from "@mantine/core";
import type { QlReferralSettings } from "@/features/quantalog/types";

export function ReferralSettingsFields({ settings, disabled }: { settings: QlReferralSettings; disabled: boolean }) {
  return (
    <>
      <Switch name="enabled" label="Referral programme is on" defaultChecked={settings.enabled} disabled={disabled} />
      <Select
        name="qualifyOn"
        label="A referral counts when the new person"
        defaultValue={settings.qualifyOn}
        data={[
          { value: "signup", label: "Signs up" },
          { value: "first_payment", label: "Makes their first payment" },
        ]}
        disabled={disabled}
        maw={320}
        comboboxProps={{ withinPortal: true }}
      />
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        <NumberInput name="rewardPercentOff" label="Reward discount" suffix="%" defaultValue={settings.rewardPercentOff} min={1} max={100} allowDecimal={false} disabled={disabled} />
        <NumberInput name="rewardValidDays" label="Reward valid for" suffix=" days" defaultValue={settings.rewardValidDays} min={1} allowDecimal={false} disabled={disabled} />
        <NumberInput
          name="maxRewardsPerUser"
          label="Rewards per person"
          description="0 means no limit"
          defaultValue={settings.maxRewardsPerUser}
          min={0}
          allowDecimal={false}
          disabled={disabled}
        />
      </SimpleGrid>
    </>
  );
}
