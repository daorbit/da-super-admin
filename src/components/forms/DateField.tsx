"use client";

import { DatePickerInput, type DatePickerInputProps } from "@mantine/dates";
import dayjs from "dayjs";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

type DateFieldProps = Omit<DatePickerInputProps<"default">, "value" | "onChange" | "type"> & { defaultValue?: string | null; disablePast?: boolean };

const today = () => dayjs().format("YYYY-MM-DD");

export function DateField({ defaultValue, disablePast = false, ...props }: DateFieldProps) {
  const [value, setValue] = useState<string | null>(defaultValue ? defaultValue.slice(0, 10) : null);
  return (
    <DatePickerInput
      value={value}
      onChange={setValue}
      valueFormat="DD MMM YYYY"
      leftSection={<CalendarDays size={16} />}
      leftSectionPointerEvents="none"
      clearable
      minDate={disablePast ? today() : undefined}
      popoverProps={{ withinPortal: true, shadow: "md" }}
      {...props}
    />
  );
}
