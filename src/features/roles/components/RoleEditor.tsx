"use client";

import type { PlatformPermission } from "@da-orbit/platform-connector";
import { Group, Stack, Textarea, TextInput } from "@mantine/core";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PermissionMatrix } from "@/features/roles/components/PermissionMatrix";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError, type ActionState } from "@/lib/action-state";

type RoleEditorProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  initial?: { name: string; description: string; permissions: PlatformPermission[] };
  submitLabel: string;
};

export function RoleEditor({ action, initial, submitLabel }: RoleEditorProps) {
  const { state, submit } = useAdminAction(action);

  return (
    <form action={submit}>
      <Stack gap="lg">
        <Card>
          <CardHeader title="Details" />
          <CardBody>
            <Stack gap="md" maw={560}>
              <TextInput label="Name" name="name" defaultValue={initial?.name} required maxLength={60} error={fieldError(state, "name")} />
              <Textarea label="Description" name="description" defaultValue={initial?.description} maxLength={240} error={fieldError(state, "description")} />
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Permissions" description="Product scope is chosen when the role is granted to someone." />
          <PermissionMatrix selected={initial?.permissions ?? []} error={fieldError(state, "permissions")} />
        </Card>
        <Group justify="flex-end">
          <SubmitButton>{submitLabel}</SubmitButton>
        </Group>
      </Stack>
    </form>
  );
}
