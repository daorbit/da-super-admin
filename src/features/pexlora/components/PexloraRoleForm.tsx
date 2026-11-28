"use client";

import { Text } from "@mantine/core";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { SegmentedField } from "@/components/forms/SegmentedField";
import { SettingsForm } from "@/components/forms/SettingsForm";
import { pexloraCopy, PX_ROLE_OPTIONS } from "@/features/pexlora/copy";
import { changePxRoleAction } from "@/features/pexlora/server/actions";
import type { PxUser } from "@/features/pexlora/types";

export function PexloraRoleForm({ user, readOnly }: { user: PxUser; readOnly: boolean }) {
  const locked = readOnly || user.owner;
  return (
    <SettingsForm title={pexloraCopy.roleTitle} description={pexloraCopy.roleDescription} action={changePxRoleAction} submitLabel="Save Role" readOnly={locked}>
      <HiddenFields values={{ userId: user.id, label: user.email }} />
      <SegmentedField name="role" label="Role" data={PX_ROLE_OPTIONS} defaultValue={user.role} disabled={locked} />
      {user.owner && (
        <Text size="xs" c="dimmed">
          {pexloraCopy.ownerLocked}
        </Text>
      )}
    </SettingsForm>
  );
}
