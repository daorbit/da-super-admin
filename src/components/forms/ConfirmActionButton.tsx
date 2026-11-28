"use client";

import { ActionIcon, Button, Tooltip, type ButtonProps } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import type { ReactNode } from "react";
import { ActionDialog } from "@/components/forms/ActionDialog";
import type { HiddenValues } from "@/components/forms/HiddenFields";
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
  confirmText?: string;
  onSuccess?: () => void;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  children?: ReactNode;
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
  confirmText,
  onSuccess,
  variant = "default",
  size = "xs",
  children,
}: ConfirmActionButtonProps) {
  const [opened, { open, close }] = useDisclosure(false);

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
      <ActionDialog
        opened={opened}
        onClose={close}
        action={action}
        values={values}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        danger={danger}
        confirmText={confirmText}
        onSuccess={onSuccess}
      >
        {children}
      </ActionDialog>
    </>
  );
}
