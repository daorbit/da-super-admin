import { Alert, Code, Group, Stack, Text } from "@mantine/core";
import { Info } from "lucide-react";
import { TextLink } from "@/components/ui/ButtonLink";
import { FactsCard, type Fact } from "@/components/ui/FactsCard";
import { ProductMark } from "@/components/ui/ProductMark";
import { routes } from "@/config/site";
import { productsCopy } from "@/features/products/copy";
import type { ProductView } from "@/server/products/products.service";

type ProductDetailsCardProps = { product: ProductView; host: ProductView | null; hosted: ProductView[] };

function ProductLink({ product }: { product: ProductView }) {
  return (
    <Group gap="xs" wrap="nowrap">
      <ProductMark productKey={product.key} name={product.name} size={18} />
      <TextLink href={routes.product(product.key)} size="sm">
        {product.name}
      </TextLink>
    </Group>
  );
}

export function ProductDetailsCard({ product, host, hosted }: ProductDetailsCardProps) {
  const facts: Fact[] = [
    { label: "Key", value: <Code>{product.key}</Code> },
    { label: "Type", value: product.kind === "hosted" ? "Runs inside another product" : "Standalone" },
    { label: "API base URL", value: product.baseUrl ? <Code>{product.baseUrl}</Code> : productsCopy.notSet },
  ];
  if (host) facts.push({ label: "Hosted by", value: <ProductLink product={host} /> });
  if (hosted.length)
    facts.push({
      label: "Apps inside",
      value: (
        <Stack gap={6}>
          {hosted.map((app) => (
            <ProductLink key={app.key} product={app} />
          ))}
        </Stack>
      ),
    });

  return (
    <Stack gap="md">
      {!product.connected && (
        <Alert variant="light" color="orange" radius="lg" icon={<Info size={16} />}>
          <Text size="sm">{productsCopy.connectorPending}</Text>
        </Alert>
      )}
      <FactsCard title="Details" facts={facts} />
    </Stack>
  );
}
