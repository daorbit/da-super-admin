import { Skeleton, Stack } from "@mantine/core";
import { Card, CardHeader } from "@/components/ui/Card";

export function SectionSkeleton({ title, rows = 4 }: { title: string; rows?: number }) {
  return (
    <Card aria-busy aria-label={`Loading ${title}`}>
      <CardHeader title={title} />
      <Stack gap="sm" p="md">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} height={14} radius="sm" />
        ))}
      </Stack>
    </Card>
  );
}
