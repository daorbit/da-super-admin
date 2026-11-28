"use client";

import { Stack } from "@mantine/core";
import type { ReactNode } from "react";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useAdminAction } from "@/hooks/useAdminAction";
import type { ActionState } from "@/lib/action-state";

type SettingsFormProps = {
  title: string;
  description?: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  submitLabel: string;
  note?: string;
  readOnly?: boolean;
  extraActions?: ReactNode;
  children: ReactNode;
};

export function SettingsForm({ title, description, action, submitLabel, note, readOnly = false, extraActions, children }: SettingsFormProps) {
  const { submit } = useAdminAction(action);
  return (
    <Card>
      <CardHeader title={title} description={description} />
      <form action={submit}>
        <CardBody>
          <Stack gap="md" maw={640}>
            {children}
          </Stack>
        </CardBody>
        {!readOnly && (
          <CardFooter note={note}>
            {extraActions}
            <SubmitButton>{submitLabel}</SubmitButton>
          </CardFooter>
        )}
      </form>
    </Card>
  );
}
