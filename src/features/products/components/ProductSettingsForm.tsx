"use client";

import { Stack, Textarea, TextInput } from "@mantine/core";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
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
      <CardHeader title="Connection" description="Where the console sends signed requests. Secrets are never stored or shown here." />
      <form action={submit}>
        <CardBody>
          <Stack gap="md" maw={560}>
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
          </Stack>
        </CardBody>
        {!readOnly && (
          <CardFooter>
            <SubmitButton>Save Changes</SubmitButton>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
