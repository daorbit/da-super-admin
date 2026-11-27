"use client";

import { Alert, Button, Modal, Stack, TextInput } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Info, UserPlus } from "lucide-react";
import { useState } from "react";
import { ScopePicker } from "@/components/forms/ScopePicker";
import { CopyField } from "@/components/ui/CopyField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { RoleSelect } from "@/features/admins/components/RoleSelect";
import { inviteAdmin } from "@/features/admins/server/actions";
import type { AdminFormOptions } from "@/features/admins/types";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";

export function InviteAdminDialog({ roles, products }: AdminFormOptions) {
  const [opened, { open, close }] = useDisclosure(false);
  const [link, setLink] = useState<string | null>(null);
  const { state, submit } = useAdminAction(inviteAdmin, { onSuccess: (result) => setLink(result.data?.url ?? null) });

  const dismiss = () => {
    close();
    setLink(null);
  };

  return (
    <>
      <Button leftSection={<UserPlus size={16} />} onClick={open}>
        Invite Administrator
      </Button>
      <Modal opened={opened} onClose={dismiss} title={link ? "Send this invite link" : "Invite an administrator"}>
        {link ? (
          <Stack gap="md">
            <Alert variant="light" icon={<Info size={16} />}>
              The link works once and expires in 72 hours. It isn&apos;t shown again.
            </Alert>
            <CopyField value={link} label="Invite link" />
            <Button variant="default" onClick={dismiss} ml="auto">
              Done
            </Button>
          </Stack>
        ) : (
          <form action={submit}>
            <Stack gap="md">
              <TextInput label="Email" name="email" type="email" required data-autofocus error={fieldError(state, "email")} />
              <RoleSelect roles={roles} error={fieldError(state, "roleId")} />
              <ScopePicker products={products} error={fieldError(state, "products")} />
              <SubmitButton ml="auto">Create Invite</SubmitButton>
            </Stack>
          </form>
        )}
      </Modal>
    </>
  );
}
