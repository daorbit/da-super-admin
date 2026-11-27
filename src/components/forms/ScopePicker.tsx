"use client";

import { Checkbox, Group, Input, SegmentedControl, SimpleGrid, Stack, Text } from "@mantine/core";
import { useState } from "react";
import { ProductMark } from "@/components/ui/ProductMark";

export type ScopeOption = { key: string; name: string };

export function ScopePicker({ products, error }: { products: ScopeOption[]; error?: string }) {
  const [mode, setMode] = useState("*");

  return (
    <Input.Wrapper label="Products" error={error}>
      <Stack gap="sm" mt={6}>
        <input type="hidden" name="scope" value={mode} />
        <SegmentedControl
          fullWidth
          value={mode}
          onChange={setMode}
          data={[
            { value: "*", label: "All products" },
            { value: "some", label: "Selected products" },
          ]}
        />
        {mode === "some" && (
          <SimpleGrid cols={2} spacing="xs">
            {products.map((product) => (
              <Checkbox
                key={product.key}
                name="products"
                value={product.key}
                label={
                  <Group gap={8} wrap="nowrap">
                    <ProductMark productKey={product.key} name={product.name} size={18} />
                    <Text size="sm">{product.name}</Text>
                  </Group>
                }
              />
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </Input.Wrapper>
  );
}
