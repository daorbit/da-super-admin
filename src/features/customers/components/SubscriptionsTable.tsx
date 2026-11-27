import type { PlatformSubscription } from "@da-orbit/platform-connector";
import { Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { TextLink } from "@/components/ui/ButtonLink";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { routes } from "@/config/site";
import { CYCLE_LABELS, SUBSCRIPTION_STATUS } from "@/features/customers/components/status-tones";
import { formatDate } from "@/lib/format";

type SubscriptionsTableProps = { productKey: string; subscriptions: PlatformSubscription[]; showOwner?: boolean };

export function SubscriptionsTable({ productKey, subscriptions, showOwner = true }: SubscriptionsTableProps) {
  return (
    <Table minWidth={760}>
      <THead>
        <Tr>
          <Th>{subscriptions[0]?.subjectType === "user" ? "Customer" : "Workspace"}</Th>
          <Th>Plan</Th>
          <Th>Status</Th>
          <Th>Period ends</Th>
          <Th>Renewal</Th>
        </Tr>
      </THead>
      <TBody>
        {subscriptions.map((subscription) => {
          const status = SUBSCRIPTION_STATUS[subscription.status];
          return (
            <Tr key={subscription.id}>
              <Td>
                <Text size="sm" fw={500}>
                  {subscription.subjectLabel}
                </Text>
                {showOwner && subscription.ownerEmail && (
                  <TextLink href={routes.user(productKey, subscription.ownerId)} size="xs" c="dimmed">
                    {subscription.ownerEmail}
                  </TextLink>
                )}
              </Td>
              <Td>
                <Text size="sm">
                  {subscription.planName}
                  {subscription.cycle && (
                    <Text span size="sm" c="dimmed">
                      {" "}
                      · {CYCLE_LABELS[subscription.cycle] ?? subscription.cycle}
                    </Text>
                  )}
                </Text>
              </Td>
              <Td>
                <Badge tone={status.tone} dot>
                  {status.label}
                </Badge>
              </Td>
              <Td>
                <Text size="sm" c="dimmed">
                  {subscription.currentPeriodEnd ? formatDate(subscription.currentPeriodEnd) : "No end"}
                </Text>
              </Td>
              <Td>
                <Text size="sm" c="dimmed">
                  {subscription.autoRenew ? `Auto-renew${subscription.renewalStatus ? ` · ${subscription.renewalStatus}` : ""}` : "Manual"}
                </Text>
              </Td>
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}
