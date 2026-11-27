"use client";

import { Input, SegmentedControl } from "@mantine/core";
import { useState } from "react";

type SegmentedFieldProps = { name: string; label: string; data: { value: string; label: string }[]; defaultValue: string };

export function SegmentedField({ name, label, data, defaultValue }: SegmentedFieldProps) {
  const [value, setValue] = useState(defaultValue);
  return (
    <Input.Wrapper label={label}>
      <input type="hidden" name={name} value={value} />
      <SegmentedControl fullWidth mt={6} value={value} onChange={setValue} data={data} />
    </Input.Wrapper>
  );
}
