"use client";

import { Checkbox, NumberInput, Select, SimpleGrid, Stack, TextInput } from "@mantine/core";
import { ADDON_TYPES, type QlAddon } from "@/features/quantalog/types";

const TYPE_LABELS: Record<(typeof ADDON_TYPES)[number], string> = {
  audit: "SEO audits",
  crawl: "Site crawls",
  orbit: "Orbit AI questions",
  "post-slots": "Scheduled posts",
  "form-submissions": "Form responses",
  "media-slots": "Media uploads",
};

export function AddonFields({ addon }: { addon?: QlAddon }) {
  return (
    <Stack gap="sm">
      <SimpleGrid cols={2} spacing="sm">
        <TextInput name="name" label="Name" defaultValue={addon?.name} required data-autofocus />
        <TextInput name="slug" label="Slug" defaultValue={addon?.slug} required description="Lowercase, used in links" />
      </SimpleGrid>
      <SimpleGrid cols={2} spacing="sm">
        <Select
          name="type"
          label="Adds"
          data={ADDON_TYPES.map((type) => ({ value: type, label: TYPE_LABELS[type] }))}
          defaultValue={addon?.type ?? "audit"}
          comboboxProps={{ withinPortal: true }}
        />
        <NumberInput name="quantity" label="Quantity" defaultValue={addon?.quantity ?? 1} min={1} allowNegative={false} allowDecimal={false} />
      </SimpleGrid>
      <SimpleGrid cols={3} spacing="sm">
        <NumberInput name="priceINR" label="Price, INR" prefix="₹" defaultValue={addon?.price.INR ?? 0} min={0} allowNegative={false} />
        <NumberInput name="priceUSD" label="Price, USD" prefix="$" defaultValue={addon?.price.USD ?? 0} min={0} allowNegative={false} decimalScale={2} />
        <NumberInput name="sortOrder" label="Order" defaultValue={addon?.sortOrder ?? 0} min={0} allowNegative={false} allowDecimal={false} />
      </SimpleGrid>
      <Checkbox name="active" label="On sale" defaultChecked={addon?.active ?? true} />
    </Stack>
  );
}

export function addonTypeLabel(type: QlAddon["type"]) {
  return TYPE_LABELS[type] ?? type;
}
