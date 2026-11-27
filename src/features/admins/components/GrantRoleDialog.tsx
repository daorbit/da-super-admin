"use client";

import { Button, Modal, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { ShieldPlus } from "lucide-react";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { ScopePicker } from "@/components/forms/ScopePicker";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { RoleSelect } from "@/features/admins/components/RoleSelect";
import { grantAdminRole } from "@/features/admins/server/actions";
import type { AdminFormOptions } from "@/features/admins/types";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";

export function GrantRoleDialog({ adminId, adminName, roles, products }: AdminFormOptions & { adminId: string; adminName: string }) {
  const [opened, { open, close }] = useDisclosure(false);
  const { state, submit } = useAdminAction(grantAdminRole, { onSuccess: close });

  return (
    <>
      <Button variant="default" size="xs" leftSection={<ShieldPlus size={14} />} onClick={open}>
        Grant Role
      </Button>
      <Modal opened={opened} onClose={close} title={`Grant a role to ${adminName}`}>
        <form action={submit}>
          <Stack gap="md">
            <Text size="sm" c="dimmed">
              Granting a role they already have replaces its product scope.
            </Text>
            <HiddenFields values={{ adminId }} />
            <RoleSelect roles={roles} error={fieldError(state, "roleId")} />
            <ScopePicker products={products} error={fieldError(state, "products")} />
            <SubmitButton ml="auto">Grant Role</SubmitButton>
          </Stack>
        </form>
      </Modal>
    </>
  );
}
