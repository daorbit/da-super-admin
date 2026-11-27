"use client";

import { Stack } from "@mantine/core";
import { ArrowLeft } from "lucide-react";
import { useActionState } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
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
      <Stack gap="lg">
        <CodeField error={codeError} autoFocus autoSubmit />
        {state.status === "error" && !codeError && <FormError message={state.message} />}
        <Stack gap="xs">
          <SubmitButton fullWidth size="md">
            Verify and Sign In
          </SubmitButton>
          <ButtonLink href={routes.signIn} variant="subtle" color="gray" fullWidth leftSection={<ArrowLeft size={15} />}>
            Use a Different Account
          </ButtonLink>
        </Stack>
      </Stack>
    </form>
  );
}
