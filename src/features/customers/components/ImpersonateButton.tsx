"use client";

import { Button, Group, Modal, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { ExternalLink, LogIn } from "lucide-react";
import { useState } from "react";
import { HiddenFields } from "@/components/forms/HiddenFields";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { ActionUser } from "@/features/customers/components/UserActionDialogs";
import { impersonateUserAction } from "@/features/customers/server/user-actions";
import { useAdminAction } from "@/hooks/useAdminAction";

export function ImpersonateButton({ productKey, user, disabled = false }: { productKey: string; user: ActionUser; disabled?: boolean }) {
  const [opened, { open, close }] = useDisclosure(false);
  const [url, setUrl] = useState<string | null>(null);
  const { submit } = useAdminAction(impersonateUserAction, { silentSuccess: true, onSuccess: (state) => setUrl(state.data?.url ?? null) });
  const dismiss = () => {
    close();
    setUrl(null);
  };

  return (
    <>
      <Button variant="default" size="xs" leftSection={<LogIn size={14} />} onClick={open} disabled={disabled || user.role === "super_admin"}>
        Open
      </Button>
      <Modal opened={opened} onClose={dismiss} title={url ? "Ready to open" : `Open ${user.email}'s account?`} size="sm">
        {url ? (
          <Stack gap="md">
            <Text size="sm" c="dimmed">
              The link works once, within 60 seconds. Use Exit in Quantalog to get back to your own account.
            </Text>
            <Button component="a" href={url} target="_blank" rel="noreferrer" rightSection={<ExternalLink size={15} />} onClick={dismiss}>
              Open Quantalog
            </Button>
          </Stack>
        ) : (
          <form action={submit}>
            <HiddenFields values={{ productKey, userId: user.id, label: user.email }} />
            <Stack gap="md">
              <Text size="sm" c="dimmed">
                You see Quantalog exactly as they do, for up to an hour. It&apos;s recorded here and appears in their list of signed-in devices.
              </Text>
              <Group justify="flex-end" gap="xs">
                <Button variant="default" onClick={dismiss}>
                  Cancel
                </Button>
                <SubmitButton>Continue</SubmitButton>
              </Group>
            </Stack>
          </form>
        )}
      </Modal>
    </>
  );
}
