"use client";

import { Group, Stack, Text } from "@mantine/core";
import { HiddenFields, type HiddenValues } from "@/components/forms/HiddenFields";
import { SegmentedField } from "@/components/forms/SegmentedField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useAdminAction } from "@/hooks/useAdminAction";
import type { ActionState } from "@/lib/action-state";

type ChoiceFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values: HiddenValues;
  name: string;
  label: string;
  options: { value: string; label: string }[];
  defaultValue: string;
  submitLabel: string;
  lockedNote?: string;
};

export function ChoiceForm({ action, values, name, label, options, defaultValue, submitLabel, lockedNote }: ChoiceFormProps) {
  const { submit } = useAdminAction(action);
  const locked = Boolean(lockedNote);
  return (
    <form action={submit}>
      <HiddenFields values={values} />
      <Stack gap="sm">
        <SegmentedField name={name} label={label} data={options} defaultValue={defaultValue} disabled={locked} />
        {locked ? (
          <Text size="xs" c="dimmed">
            {lockedNote}
          </Text>
        ) : (
          <Group justify="flex-end">
            <SubmitButton size="sm">{submitLabel}</SubmitButton>
          </Group>
        )}
      </Stack>
    </form>
  );
}
