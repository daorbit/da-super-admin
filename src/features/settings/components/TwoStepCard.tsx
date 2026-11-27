import { Group, Text, ThemeIcon } from "@mantine/core";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody } from "@/components/ui/Card";

export function TwoStepCard() {
  return (
    <Card>
      <CardBody>
        <Group gap="md" wrap="nowrap" align="flex-start">
          <ThemeIcon variant="light" color="teal" size={40} radius="md">
            <ShieldCheck size={20} />
          </ThemeIcon>
          <div>
            <Group gap="xs">
              <Text fw={600} size="sm">
                Two-step sign-in
              </Text>
              <Badge tone="success" dot>
                On
              </Badge>
            </Group>
            <Text size="sm" c="dimmed" mt={4}>
              Every sign-in asks for a code from your authenticator app.
            </Text>
          </div>
        </Group>
      </CardBody>
    </Card>
  );
}
