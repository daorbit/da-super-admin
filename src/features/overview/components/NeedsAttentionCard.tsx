import { Badge, Box, Group, Stack, Text, ThemeIcon } from "@mantine/core";
import { CircleCheck, CreditCard, MessageSquareText, PlugZap, Wrench, type LucideIcon } from "lucide-react";
import { TONE_COLORS } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Card, CardHeader } from "@/components/ui/Card";
import uiClasses from "@/components/ui/ui.module.css";
import { attentionItems, type AttentionKind } from "@/features/overview/server/attention";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

const KIND_ICONS: Record<AttentionKind, LucideIcon> = { connection: PlugZap, payments: CreditCard, reviews: MessageSquareText, maintenance: Wrench };

export const NEEDS_ATTENTION_TITLE = "Needs attention";

type NeedsAttentionCardProps = { products: ProductView[]; admin: CurrentAdmin; since: Date };

export async function NeedsAttentionCard({ products, admin, since }: NeedsAttentionCardProps) {
  const items = await attentionItems(products, admin, since);

  return (
    <Card h="100%">
      <CardHeader
        title={NEEDS_ATTENTION_TITLE}
        actions={
          items.length > 0 && (
            <Badge color="brand" variant="light">
              {items.length} {items.length === 1 ? "item" : "items"}
            </Badge>
          )
        }
      />
      {items.length === 0 ? (
        <Stack align="center" gap={6} py="xl" px="md" ta="center">
          <ThemeIcon variant="light" color="teal" size={40} radius="xl" aria-hidden>
            <CircleCheck size={20} />
          </ThemeIcon>
          <Text fw={600}>All clear</Text>
          <Text size="sm" c="dimmed">
            No connection problems, failed payments or reviews waiting.
          </Text>
        </Stack>
      ) : (
        <Box className={uiClasses.divided}>
          {items.map((item) => {
            const Icon = KIND_ICONS[item.kind];
            return (
              <Group key={item.key} gap="sm" wrap="nowrap" px="md" py="sm">
                <ThemeIcon variant="light" color={TONE_COLORS[item.tone]} size={34} radius="md" aria-hidden>
                  <Icon size={16} />
                </ThemeIcon>
                <Box flex={1} miw={0}>
                  <Text size="sm" fw={600}>
                    {item.title}
                  </Text>
                  <Text size="xs" c="dimmed" lineClamp={2}>
                    {item.detail}
                  </Text>
                </Box>
                <ButtonLink href={item.href} variant="subtle" size="compact-sm">
                  {item.action}
                </ButtonLink>
              </Group>
            );
          })}
        </Box>
      )}
    </Card>
  );
}
