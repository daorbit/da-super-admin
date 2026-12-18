import { Stack, Text } from "@mantine/core";
import uiClasses from "@/components/ui/ui.module.css";

export function PexloraTotalTile({ label, value }: { label: string; value: string }) {
  return (
    <Stack gap={6} className={uiClasses.limitTile}>
      <Text size="sm" fw={500}>
        {label}
      </Text>
      <Text className="tabular" fz={26} fw={650} lh={1.1}>
        {value}
      </Text>
    </Stack>
  );
}
