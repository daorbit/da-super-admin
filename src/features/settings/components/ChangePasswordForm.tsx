"use client";

import { PasswordInput, Stack } from "@mantine/core";
import { useRef } from "react";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PASSWORD_HINT } from "@/config/site";
import { changePassword } from "@/features/auth/server/account-actions";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";

export function ChangePasswordForm() {
  const form = useRef<HTMLFormElement>(null);
  const { state, submit } = useAdminAction(changePassword, { onSuccess: () => form.current?.reset() });

  return (
    <Card>
      <CardHeader title="Password" description="Changing it signs out every other device." />
      <form ref={form} action={submit}>
        <CardBody>
          <Stack gap="md">
            <PasswordInput label="Current password" name="current" autoComplete="current-password" required error={fieldError(state, "current")} />
            <PasswordInput
              label="New password"
              description={PASSWORD_HINT}
              name="password"
              autoComplete="new-password"
              required
              error={fieldError(state, "password")}
            />
            <PasswordInput label="Confirm new password" name="confirm" autoComplete="new-password" required error={fieldError(state, "confirm")} />
          </Stack>
        </CardBody>
        <CardFooter>
          <SubmitButton>Change Password</SubmitButton>
        </CardFooter>
      </form>
    </Card>
  );
}
