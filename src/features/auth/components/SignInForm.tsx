"use client";

import { PasswordInput, Stack, TextInput } from "@mantine/core";
import { AtSign, Lock } from "lucide-react";
import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormError } from "@/features/auth/components/FormError";
import { signIn } from "@/features/auth/server/login-actions";
import { fieldError, idleState } from "@/lib/action-state";

export function SignInForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(signIn, idleState);
  const emailError = fieldError(state, "email");
  const passwordError = fieldError(state, "password");

  return (
    <form action={formAction}>
      <Stack gap="md">
        {next && <input type="hidden" name="next" value={next} />}
        <TextInput
          label="Work email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="name@daorbit.in"
          leftSection={<AtSign size={16} />}
          size="md"
          required
          autoFocus
          error={emailError}
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          leftSection={<Lock size={16} />}
          size="md"
          required
          error={passwordError}
        />
        {state.status === "error" && !emailError && !passwordError && <FormError message={state.message} />}
        <SubmitButton fullWidth size="md" mt="xs">
          Continue
        </SubmitButton>
      </Stack>
    </form>
  );
}
