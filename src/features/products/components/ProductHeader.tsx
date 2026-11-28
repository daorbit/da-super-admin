import { Box, Group, Stack, Text, Title } from "@mantine/core";
import { Users } from "lucide-react";
import { ScopeButton } from "@/components/data/ScopeButton";
import { ProductMark } from "@/components/ui/ProductMark";
import { RefreshButton } from "@/components/ui/RefreshButton";
import { routes } from "@/config/site";
import { CheckConnectionButton } from "@/features/products/components/CheckConnectionButton";
import { ProductStatusBadge } from "@/features/products/components/ProductStatusBadge";
import type { ActionState } from "@/lib/action-state";
import type { ProductView } from "@/server/products/products.service";

type ProductHeaderProps = { product: ProductView; checkAction: () => Promise<ActionState> };

export function ProductHeader({ product, checkAction }: ProductHeaderProps) {
  return (
    <Group justify="space-between" align="center" gap="md" wrap="wrap">
      <Group gap="md" wrap="nowrap" miw={0}>
        <ProductMark productKey={product.key} name={product.name} size={48} />
        <Stack gap={4} miw={0}>
          <Group gap="sm" wrap="wrap">
            <Title order={1}>{product.name}</Title>
            <ProductStatusBadge status={product.status} />
          </Group>
          {product.description && (
            <Text size="sm" c="dimmed" maw={640}>
              {product.description}
            </Text>
          )}
        </Stack>
      </Group>
      <Box>
        <Group gap="xs">
          {product.plannedCapabilities.includes("users") && (
            <ScopeButton scopeKey={product.key} href={routes.users} variant="default" leftSection={<Users size={15} />}>
              View Users
            </ScopeButton>
          )}
          <CheckConnectionButton action={checkAction} />
          <RefreshButton />
        </Group>
      </Box>
    </Group>
  );
}
