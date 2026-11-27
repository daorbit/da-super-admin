"use client";

import { Group, Stack, Textarea, TextInput } from "@mantine/core";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError, type ActionState } from "@/lib/action-state";

type ProductSettingsFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  initial: { description: string; baseUrl: string; healthPath: string };
  readOnly: boolean;
};

export function ProductSettingsForm({ action, initial, readOnly }: ProductSettingsFormProps) {
  const { state, submit } = useAdminAction(action);

  return (
    <Card>
      <CardHeader title="Connection settings" description="Where the console reaches this product's connector." />
      <CardBody>
        <form action={submit}>
          <Stack gap="md">
            <TextInput
              label="API base URL"
              description="The product backend, without a trailing slash."
              name="baseUrl"
              defaultValue={initial.baseUrl}
              placeholder="https://api.example.com"
              disabled={readOnly}
              error={fieldError(state, "baseUrl")}
            />
            <TextInput label="Health check path" name="healthPath" defaultValue={initial.healthPath} placeholder="/api/health" disabled={readOnly} error={fieldError(state, "healthPath")} />
            <Textarea label="Description" name="description" defaultValue={initial.description} maxLength={300} disabled={readOnly} error={fieldError(state, "description")} />
            {!readOnly && (
              <Group justify="flex-end">
                <SubmitButton>Save Changes</SubmitButton>
              </Group>
            )}
          </Stack>
        </form>
      </CardBody>
    </Card>
  );
}
