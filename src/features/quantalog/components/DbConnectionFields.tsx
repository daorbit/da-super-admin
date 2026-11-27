"use client";

import { NumberInput, PasswordInput, SimpleGrid, Stack, TextInput } from "@mantine/core";

export function DbConnectionFields() {
  return (
    <Stack gap="sm">
      <TextInput name="label" label="Name" placeholder="DA Forms database" required data-autofocus />
      <PasswordInput
        name="uri"
        label="Connection string"
        description="Use a read-only database user. Quantalog stores it encrypted and never shows it again."
        placeholder="mongodb+srv://…"
        autoComplete="off"
        required
      />
      <SimpleGrid cols={2} spacing="sm">
        <TextInput name="dbName" label="Database name" description="Optional if it's in the string" />
        <NumberInput name="limitMb" label="Storage limit" suffix=" MB" defaultValue={512} min={1} allowNegative={false} allowDecimal={false} />
      </SimpleGrid>
    </Stack>
  );
}
