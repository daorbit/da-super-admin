"use client";

import { Group, Image, PasswordInput, Stack, Text, TextInput } from "@mantine/core";
import { useActionState, type ReactNode } from "react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PASSWORD_HINT } from "@/config/site";
import classes from "@/features/auth/components/auth.module.css";
import { CodeField } from "@/features/auth/components/CodeField";
import { FormError } from "@/features/auth/components/FormError";
import { acceptInvite } from "@/features/auth/server/invite-actions";
import { fieldError, idleState } from "@/lib/action-state";

type InviteFormProps = { token: string; email: string; qrDataUrl: string; secret: string };

function Section({ number, title, description, children }: { number: number; title: string; description: string; children: ReactNode }) {
  return (
    <Stack gap="md" className={classes.section}>
      <Group gap="sm" wrap="nowrap" align="flex-start">
        <span className={classes.stepNumber}>{number}</span>
        <div>
          <Text fw={600} size="sm">
            {title}
          </Text>
          <Text size="xs" c="dimmed">
            {description}
          </Text>
        </div>
      </Group>
      {children}
    </Stack>
  );
}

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
        <Section number={1} title="Your account" description={`You're joining as ${email}.`}>
          <TextInput label="Your name" name="name" autoComplete="name" required autoFocus error={errors.name} />
          <PasswordInput label="Password" description={PASSWORD_HINT} name="password" autoComplete="new-password" required error={errors.password} />
          <PasswordInput label="Confirm password" name="confirm" autoComplete="new-password" required error={errors.confirm} />
        </Section>

        <Section number={2} title="Two-step sign-in" description="Scan the code with an authenticator app, then enter the code it shows.">
          <Group gap="md" wrap="nowrap" align="center">
            <Image src={qrDataUrl} alt="QR code for your authenticator app" w={120} h={120} className={classes.qr} />
            <Stack gap={4} miw={0}>
              <Text size="xs" c="dimmed">
                Can&apos;t scan? Enter this key
              </Text>
              <Text size="xs" className={classes.secret}>
                {secret}
              </Text>
            </Stack>
          </Group>
          <CodeField error={errors.code} />
        </Section>

        {state.status === "error" && !hasFieldError && <FormError message={state.message} />}
        <SubmitButton fullWidth size="md">
          Create Account
        </SubmitButton>
      </Stack>
    </form>
  );
}
