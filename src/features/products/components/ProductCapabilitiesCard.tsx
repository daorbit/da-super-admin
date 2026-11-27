import { Group, SimpleGrid, Text, ThemeIcon } from "@mantine/core";
import { Check, Clock } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { CAPABILITY_LABELS } from "@/config/products";
import type { ProductView } from "@/server/products/products.service";

export function ProductCapabilitiesCard({ product }: { product: ProductView }) {
  return (
    <Card>
      <CardHeader title="What the console can do here" description="Capabilities the product's connector has switched on." />
      <CardBody>
        <SimpleGrid cols={{ base: 1, xs: 2 }} spacing="xs">
          {product.plannedCapabilities.map((capability) => {
            const live = product.capabilities.includes(capability);
            return (
              <Group key={capability} gap="sm" wrap="nowrap" px="sm" py={8} bg="var(--app-subtle)" bdrs="md">
                <ThemeIcon variant="light" color={live ? "teal" : "gray"} size={24} radius="xl">
                  {live ? <Check size={14} /> : <Clock size={14} />}
                </ThemeIcon>
                <Text size="sm" flex={1}>
                  {CAPABILITY_LABELS[capability]}
                </Text>
                <Text size="xs" c="dimmed">
                  {live ? "Live" : "Not yet"}
                </Text>
              </Group>
            );
          })}
        </SimpleGrid>
      </CardBody>
    </Card>
  );
}
