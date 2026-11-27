"use client";

import { ActionIcon, Button, Group, Modal, Text, Tooltip, type ButtonProps } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { ReactNode } from "react";
import { HiddenFields, type HiddenValues } from "@/components/forms/HiddenFields";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useAdminAction } from "@/hooks/useAdminAction";
import type { ActionState } from "@/lib/action-state";

type ConfirmActionButtonProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  values: HiddenValues;
  label: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
};

export function ConfirmActionButton({
  action,
  values,
  label,
  icon,
  iconOnly = false,
  title,
  description,
  confirmLabel,
  danger = false,
  variant = "default",
  size = "xs",
}: ConfirmActionButtonProps) {
  const [opened, { open, close }] = useDisclosure(false);
  const { submit } = useAdminAction(action, { onSuccess: close });

  return (
    <>
      {iconOnly ? (
        <Tooltip label={label}>
          <ActionIcon size="sm" color={danger ? "red" : "gray"} aria-label={label} onClick={open}>
            {icon}
          </ActionIcon>
        </Tooltip>
      ) : (
        <Button variant={variant} size={size} color={danger && variant !== "default" ? "red" : undefined} leftSection={icon} onClick={open}>
          {label}
        </Button>
      )}
      <Modal opened={opened} onClose={close} title={title} size="sm">
        <form action={submit}>
          <HiddenFields values={values} />
          <Text size="sm" c="dimmed">
            {description}
          </Text>
          <Group justify="flex-end" gap="xs" mt="lg">
            <Button variant="default" onClick={close}>
              Cancel
            </Button>
            <SubmitButton color={danger ? "red" : undefined}>{confirmLabel}</SubmitButton>
          </Group>
        </form>
      </Modal>
    </>
  );
}
