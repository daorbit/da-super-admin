"use client";

import { Stack } from "@mantine/core";
import { useActionState } from "react";
import { TextLink } from "@/components/ui/ButtonLink";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { routes } from "@/config/site";
import { CodeField } from "@/features/auth/components/CodeField";
import { FormError } from "@/features/auth/components/FormError";
import { verifySignInCode } from "@/features/auth/server/login-actions";
import { fieldError, idleState } from "@/lib/action-state";

export function VerifyForm() {
  const [state, formAction] = useActionState(verifySignInCode, idleState);
  const codeError = fieldError(state, "code");

  return (
    <form action={formAction}>
      <Stack gap="md">
        <CodeField error={codeError} autoFocus />
        {state.status === "error" && !codeError && <FormError message={state.message} />}
        <SubmitButton fullWidth>Sign In</SubmitButton>
        <TextLink href={routes.signIn} size="sm" c="dimmed" ta="center">
          Use a different account
        </TextLink>
      </Stack>
    </form>
  );
}
