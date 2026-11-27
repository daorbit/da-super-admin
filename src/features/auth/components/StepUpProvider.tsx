"use client";

import { Group, Modal, Stack, Text, ThemeIcon } from "@mantine/core";
import { ShieldCheck } from "lucide-react";
import { createContext, useActionState, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { CodeField } from "@/features/auth/components/CodeField";
import { FormError } from "@/features/auth/components/FormError";
import { confirmIdentity } from "@/features/auth/server/account-actions";
import { fieldError, idleState, type ActionState } from "@/lib/action-state";

type StepUpContext = { requestStepUp: () => Promise<boolean> };

const Context = createContext<StepUpContext>({ requestStepUp: async () => false });

export function useStepUp() {
  return useContext(Context);
}

export function StepUpProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const settle = useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOpen(false);
  }, []);

  const [state, formAction] = useActionState(async (previous: ActionState, formData: FormData) => {
    const result = await confirmIdentity(previous, formData);
    if (result.status === "success") settle(true);
    return result;
  }, idleState);

  const value = useMemo<StepUpContext>(
    () => ({
      requestStepUp: () =>
        new Promise<boolean>((resolve) => {
          resolver.current?.(false);
          resolver.current = resolve;
          setAttempt((count) => count + 1);
          setOpen(true);
        }),
    }),
    [],
  );

  const codeError = fieldError(state, "code");

  return (
    <Context.Provider value={value}>
      {children}
      <Modal
        opened={open}
        onClose={() => settle(false)}
        size="sm"
        title={
          <Group gap="sm">
            <ThemeIcon variant="light" size="md" radius="md">
              <ShieldCheck size={16} />
            </ThemeIcon>
            <Text fw={600}>Confirm it&apos;s you</Text>
          </Group>
        }
      >
        <form key={attempt} action={formAction}>
          <Stack gap="md">
            <Text size="sm" c="dimmed">
              This action is sensitive. Enter the current code from your authenticator app. You won&apos;t be asked again for 5 minutes.
            </Text>
            <CodeField error={codeError} autoFocus autoSubmit />
            {state.status === "error" && !codeError && <FormError message={state.message} />}
            <SubmitButton fullWidth>Confirm</SubmitButton>
          </Stack>
        </form>
      </Modal>
    </Context.Provider>
  );
}
