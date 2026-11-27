"use client";

import { Input, PinInput } from "@mantine/core";

export function CodeField({ error, autoFocus = false, label = "Authentication code" }: { error?: string; autoFocus?: boolean; label?: string }) {
  return (
    <Input.Wrapper label={label} description="The 6-digit code from your authenticator app." error={error}>
      <PinInput
        mt={8}
        name="code"
        length={6}
        type="number"
        oneTimeCode
        autoFocus={autoFocus}
        error={Boolean(error)}
        size="md"
        aria-label={label}
      />
    </Input.Wrapper>
  );
}
