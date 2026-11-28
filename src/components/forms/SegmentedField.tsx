"use client";

import { Input, SegmentedControl } from "@mantine/core";
import { useState } from "react";

type SegmentedFieldProps = { name: string; label: string; data: { value: string; label: string }[]; defaultValue: string; disabled?: boolean };

export function SegmentedField({ name, label, data, defaultValue, disabled = false }: SegmentedFieldProps) {
  const [value, setValue] = useState(defaultValue);
  return (
    <Input.Wrapper label={label}>
      <input type="hidden" name={name} value={value} />
      <SegmentedControl fullWidth mt={6} value={value} onChange={setValue} data={data} disabled={disabled} />
    </Input.Wrapper>
  );
}
