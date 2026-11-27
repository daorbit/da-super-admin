"use client";

import { Input, PinInput } from "@mantine/core";
import { useRef } from "react";

type CodeFieldProps = { error?: string; autoFocus?: boolean; autoSubmit?: boolean; label?: string };

export function CodeField({ error, autoFocus = false, autoSubmit = false, label = "Authentication code" }: CodeFieldProps) {
  const root = useRef<HTMLDivElement>(null);

  const submitForm = () => {
    const form = root.current?.closest("form");
    if (form) window.setTimeout(() => form.requestSubmit(), 0);
  };

  return (
    <Input.Wrapper ref={root} label={label} description="The 6-digit code from your authenticator app. It changes every 30 seconds." error={error}>
      <PinInput
        mt={10}
        name="code"
        length={6}
        type="number"
        oneTimeCode
        autoFocus={autoFocus}
        error={Boolean(error)}
        size="lg"
        gap="xs"
        aria-label={label}
        onComplete={autoSubmit ? submitForm : undefined}
      />
    </Input.Wrapper>
  );
}
