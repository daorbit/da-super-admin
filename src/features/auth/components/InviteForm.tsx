"use client";

import { Group, Image, Paper, PasswordInput, Stack, Text, TextInput } from "@mantine/core";
import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import classes from "@/features/auth/components/auth.module.css";
import { CodeField } from "@/features/auth/components/CodeField";
import { FormError } from "@/features/auth/components/FormError";
import { acceptInvite } from "@/features/auth/server/invite-actions";
import { fieldError, idleState } from "@/lib/action-state";

type InviteFormProps = { token: string; email: string; qrDataUrl: string; secret: string };

export function InviteForm({ token, email, qrDataUrl, secret }: InviteFormProps) {
  const [state, formAction] = useActionState(acceptInvite.bind(null, token), idleState);
  const errors = {
    name: fieldError(state, "name"),
    password: fieldError(state, "password"),
    confirm: fieldError(state, "confirm"),
    code: fieldError(state, "code"),
  };
  const hasFieldError = Object.values(errors).some(Boolean);

  return (
    <form action={formAction}>
      <Stack gap="md">
        <TextInput label="Email" value={email} readOnly disabled />
        <TextInput label="Your name" name="name" autoComplete="name" required autoFocus error={errors.name} />
        <PasswordInput label="Password" description="At least 12 characters." name="password" autoComplete="new-password" required error={errors.password} />
        <PasswordInput label="Confirm password" name="confirm" autoComplete="new-password" required error={errors.confirm} />

        <Paper p="md" bg="var(--app-subtle)" withBorder={false}>
          <Text fw={500} size="sm">
            Set up two-factor authentication
          </Text>
          <Text size="sm" c="dimmed" mt={4}>
            Scan this code with an authenticator app, then enter the code it shows.
          </Text>
          <Group mt="md" gap="md" wrap="nowrap" align="center">
            <Image src={qrDataUrl} alt="QR code for your authenticator app" w={120} h={120} className={classes.qr} />
            <Stack gap={4} miw={0}>
              <Text size="xs" c="dimmed">
                Or enter this key
              </Text>
              <Text size="xs" className={classes.secret}>
                {secret}
              </Text>
            </Stack>
          </Group>
          <Stack mt="md">
            <CodeField error={errors.code} />
          </Stack>
        </Paper>

        {state.status === "error" && !hasFieldError && <FormError message={state.message} />}
        <SubmitButton fullWidth>Create Account</SubmitButton>
      </Stack>
    </form>
  );
}
