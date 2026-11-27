import { Alert, Group, Stack, Text } from "@mantine/core";
import { CircleAlert, PlugZap, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { routes } from "@/config/site";
import type { ProductView } from "@/server/products/products.service";

type ProductAlert = { key: string; color: string; icon: LucideIcon; title: string; message: string; action: string; href: string };

function alertFor(product: ProductView): ProductAlert | null {
  const href = routes.product(product.key);
  if (!product.baseUrl)
    return { key: product.key, color: "orange", icon: PlugZap, title: `${product.name} isn't connected yet`, message: "Set its API base URL so its users, payments and health show up here.", action: "Set Up", href };
  if (product.lastHealth.ok === false)
    return { key: product.key, color: "red", icon: CircleAlert, title: `${product.name} failed its last health check`, message: product.lastHealth.error || "The product didn't answer the console.", action: "Check Again", href };
  if (!product.connected)
    return { key: product.key, color: "orange", icon: PlugZap, title: `${product.name} hasn't been checked yet`, message: "Run Check Connection to confirm the console can reach it.", action: "Check", href };
  if (product.status === "maintenance")
    return { key: product.key, color: "yellow", icon: Wrench, title: `${product.name} is in maintenance`, message: "Customers see a maintenance message.", action: "Open", href };
  return null;
}

export function ProductAlerts({ products }: { products: ProductView[] }) {
  const alerts = products.map(alertFor).filter((alert): alert is ProductAlert => alert !== null);
  if (alerts.length === 0) return null;

  return (
    <Stack gap="xs">
      {alerts.map(({ key, color, icon: Icon, title, message, action, href }) => (
        <Alert key={key} variant="light" color={color} radius="lg" icon={<Icon size={18} />}>
          <Group justify="space-between" gap="sm" wrap="wrap">
            <div>
              <Text size="sm" fw={600}>
                {title}
              </Text>
              <Text size="sm">{message}</Text>
            </div>
            <ButtonLink href={href} size="xs">
              {action}
            </ButtonLink>
          </Group>
        </Alert>
      ))}
    </Stack>
  );
}
