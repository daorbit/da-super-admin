import { Alert, Group, Text } from "@mantine/core";
import { PlugZap } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { routes } from "@/config/site";

export function ActionsOffNotice({ product }: { product: { key: string; name: string } }) {
  return (
    <Alert variant="light" color="orange" radius="lg" icon={<PlugZap size={18} />}>
      <Group justify="space-between" gap="sm" wrap="wrap">
        <Text size="sm">
          Actions are greyed out because {product.name} hasn&apos;t reported user actions yet. Run the updated {product.name} backend, then click Check
          Connection.
        </Text>
        <ButtonLink href={routes.product(product.key)} size="xs">
          Check Connection
        </ButtonLink>
      </Group>
    </Alert>
  );
}
