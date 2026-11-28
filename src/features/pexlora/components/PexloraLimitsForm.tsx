"use client";

import { NumberInput, SimpleGrid } from "@mantine/core";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { SettingsForm } from "@/components/forms/SettingsForm";
import { pexloraCopy } from "@/features/pexlora/copy";
import { setPxLimitsAction } from "@/features/pexlora/server/actions";
import type { PxCounts, PxUser } from "@/features/pexlora/types";

type PexloraLimitsFormProps = { user: PxUser; defaults: { free: PxCounts; pro: PxCounts }; readOnly: boolean };

export function PexloraLimitsForm({ user, defaults, readOnly }: PexloraLimitsFormProps) {
  const base = user.plan ? defaults.pro : defaults.free;
  return (
    <SettingsForm
      title={pexloraCopy.limitsTitle}
      description={pexloraCopy.limitsDescription(defaults.free, defaults.pro)}
      action={setPxLimitsAction}
      submitLabel="Save Limits"
      readOnly={readOnly}
    >
      <HiddenFields values={{ userId: user.id, label: user.email }} />
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <NumberInput
          name="files"
          label="Files per day"
          placeholder={`Default: ${base.files}`}
          defaultValue={user.custom.files ?? ""}
          min={0}
          allowNegative={false}
          allowDecimal={false}
          disabled={readOnly}
        />
        <NumberInput
          name="ai"
          label="Orbit AI requests per day"
          placeholder={`Default: ${base.ai}`}
          defaultValue={user.custom.ai ?? ""}
          min={0}
          allowNegative={false}
          allowDecimal={false}
          disabled={readOnly}
        />
      </SimpleGrid>
    </SettingsForm>
  );
}
