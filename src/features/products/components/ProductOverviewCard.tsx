import { Alert, Box, Code, Grid, GridCol, Group, Stack, Text } from "@mantine/core";
import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import classes from "@/components/ui/ui.module.css";
import { CAPABILITY_LABELS } from "@/config/products";
import { CheckConnectionButton } from "@/features/products/components/CheckConnectionButton";
import { productsCopy } from "@/features/products/copy";
import type { ActionState } from "@/lib/action-state";
import { formatRelative } from "@/lib/format";
import type { ProductView } from "@/server/products/products.service";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Grid gap="sm" py={10}>
      <GridCol span={4}>
        <Text size="sm" c="dimmed">
          {label}
        </Text>
      </GridCol>
      <GridCol span={8}>{children}</GridCol>
    </Grid>
  );
}

function HealthLine({ health }: { health: ProductView["lastHealth"] }) {
  if (!health.at) {
    return (
      <Text size="sm" c="dimmed">
        Not checked yet
      </Text>
    );
  }
  return (
    <Stack gap={4}>
      <Group gap="xs">
        <Badge tone={health.ok ? "success" : "danger"} dot>
          {health.ok ? "Healthy" : "Problem"}
        </Badge>
        <Text size="xs" c="dimmed">
          {[health.latencyMs !== null && `${health.latencyMs} ms`, formatRelative(health.at)].filter(Boolean).join(" · ")}
        </Text>
      </Group>
      {health.error && (
        <Text size="xs" c="red">
          {health.error}
        </Text>
      )}
    </Stack>
  );
}

type ProductOverviewCardProps = {
  product: ProductView;
  hostName?: string;
  checkAction: () => Promise<ActionState>;
};

export function ProductOverviewCard({ product, hostName, checkAction }: ProductOverviewCardProps) {
  return (
    <Card>
      <CardHeader title="Connector" actions={<CheckConnectionButton action={checkAction} />} />
      <CardBody py="xs">
        {!product.connected && (
          <Alert variant="light" icon={<Info size={16} />} my="sm">
            {productsCopy.connectorPending}
          </Alert>
        )}
        <Box className={classes.divided}>
          <Row label="Key">
            <Code>{product.key}</Code>
          </Row>
          <Row label="Type">
            <Text size="sm">{product.kind === "hosted" ? `Hosted inside ${hostName ?? product.hostProductKey}` : "Standalone"}</Text>
          </Row>
          <Row label="Connector">
            <Text size="sm">{product.connected ? product.connectorVersion : productsCopy.notConnected}</Text>
          </Row>
          <Row label="Capabilities">
            <Group gap={6}>
              {product.plannedCapabilities.map((capability) => (
                <Badge key={capability} tone={product.capabilities.includes(capability) ? "success" : "neutral"}>
                  {CAPABILITY_LABELS[capability]}
                </Badge>
              ))}
            </Group>
          </Row>
          <Row label="Health">
            <HealthLine health={product.lastHealth} />
          </Row>
        </Box>
      </CardBody>
    </Card>
  );
}
