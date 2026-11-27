"use client";

import { Alert, Button, Group, Modal, Stack, Text, TextInput } from "@mantine/core";
import { CircleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { HiddenFields, type HiddenValues } from "@/components/forms/HiddenFields";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useAdminAction } from "@/hooks/useAdminAction";
import type { ActionState } from "@/lib/action-state";

export type ActionDialogProps = {
  opened: boolean;
  onClose: () => void;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values: HiddenValues;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  confirmText?: string;
  onSuccess?: () => void;
  children?: ReactNode;
};

export function ActionDialog({ opened, onClose, action, values, title, description, confirmLabel, danger = false, confirmText, onSuccess, children }: ActionDialogProps) {
  const [typed, setTyped] = useState("");
  const close = () => {
    setTyped("");
    onClose();
  };
  const { state, submit } = useAdminAction(action, {
    onSuccess: () => {
      close();
      onSuccess?.();
    },
  });
  const blocked = Boolean(confirmText) && typed.trim() !== confirmText;
  const fieldErrors = state.status === "error" && state.fieldErrors ? Object.entries(state.fieldErrors).filter(([, messages]) => messages?.length) : [];

  return (
    <Modal opened={opened} onClose={close} title={title} size="md">
      <form action={submit}>
        <HiddenFields values={values} />
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            {description}
          </Text>
          {children}
          {fieldErrors.length > 0 && (
            <Alert color="red" variant="light" icon={<CircleAlert size={16} />} p="sm">
              <Stack gap={2}>
                {fieldErrors.map(([field, messages]) => (
                  <Text key={field} size="sm">
                    {messages?.[0]}
                  </Text>
                ))}
              </Stack>
            </Alert>
          )}
          {confirmText && (
            <TextInput
              label={`Type ${confirmText} to confirm`}
              value={typed}
              onChange={(event) => setTyped(event.currentTarget.value)}
              autoComplete="off"
              spellCheck={false}
            />
          )}
          <Group justify="flex-end" gap="xs">
            <Button variant="default" onClick={close}>
              Cancel
            </Button>
            <SubmitButton color={danger ? "red" : undefined} disabled={blocked}>
              {confirmLabel}
            </SubmitButton>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
