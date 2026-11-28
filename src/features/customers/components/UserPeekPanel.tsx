import { Box, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import { ArrowUpRight, X } from "lucide-react";
import type { ReactNode } from "react";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink, IconLink } from "@/components/ui/ButtonLink";
import { Card } from "@/components/ui/Card";
import { ProductMark } from "@/components/ui/ProductMark";
import classes from "@/components/ui/ui.module.css";
import { routes } from "@/config/site";
import { PAYMENT_STATUS } from "@/features/customers/components/status-tones";
import { actionUser } from "@/features/customers/action-user";
import { ImpersonateButton } from "@/features/customers/components/ImpersonateButton";
import { UserActionsMenu } from "@/features/customers/components/UserActionsMenu";
import { UserIdentity } from "@/features/customers/components/UserIdentity";
import { userActionsAllowed } from "@/features/customers/server/action-access";
import { paidTotals } from "@/features/customers/paid-total";
import { loadUserDetail } from "@/features/customers/server/user-detail";
import { formatDate, formatRelative } from "@/lib/format";
import { formatMoney, formatTotals } from "@/lib/money";
import type { CurrentAdmin } from "@/server/auth/current-admin";
import type { ProductView } from "@/server/products/products.service";

const RECENT_PAYMENTS = 4;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap="xs" px="md" py="md">
      <Text size="xs" fw={600} tt="uppercase" c="dimmed" lts="0.05em">
        {title}
      </Text>
      {children}
    </Stack>
  );
}

type UserPeekPanelProps = { product: ProductView; admin: CurrentAdmin; userId: string; closeHref: string; productNames: Record<string, string> };

export async function UserPeekPanel({ product, admin, userId, closeHref, productNames }: UserPeekPanelProps) {
  const load = await loadUserDetail(product, admin, userId);

  return (
    <Card aria-label="Person details">
      <Group justify="space-between" align="flex-start" wrap="nowrap" px="md" pt="md" pb="sm" gap="sm">
        {load.ok ? <UserIdentity user={load.detail.user} product={product} compact /> : <Text fw={600}>Person details</Text>}
        <IconLink href={closeHref} scroll={false} label="Close details" variant="subtle" color="gray">
          <X size={16} />
        </IconLink>
      </Group>

      {!load.ok ? (
        <ConnectorNotice productName={product.name} productKey={product.key} message={load.result.message} />
      ) : (
        <Box className={classes.divided}>
          <SimpleGrid cols={2} spacing="md" verticalSpacing="sm" px="md" py="md">
            <div>
              <Text size="xs" c="dimmed">
                Joined
              </Text>
              <Text size="sm">{formatDate(load.detail.user.createdAt)}</Text>
            </div>
            <div>
              <Text size="xs" c="dimmed">
                Last active
              </Text>
              <Text size="sm">{formatRelative(load.detail.user.lastActiveAt)}</Text>
            </div>
            <div>
              <Text size="xs" c="dimmed">
                Paid to date
              </Text>
              <Text size="sm" className="tabular">
                {formatTotals(paidTotals(load.detail.payments))}
              </Text>
            </div>
            <div>
              <Text size="xs" c="dimmed">
                {load.detail.workspaces.length ? "Workspaces" : "Role"}
              </Text>
              <Text size="sm">{load.detail.workspaces.length || load.detail.user.role}</Text>
            </div>
          </SimpleGrid>

          {load.linked.length > 0 && (
            <Section title="Also uses">
              {load.linked.map((account) => (
                <Group key={`${account.productKey}:${account.externalId}`} gap="sm" wrap="nowrap">
                  <ProductMark productKey={account.productKey} name={productNames[account.productKey] ?? account.productKey} size={24} />
                  <Box flex={1} miw={0}>
                    <Text size="sm" fw={500}>
                      {productNames[account.productKey] ?? account.productKey}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {account.planName || "Free"} · active {formatRelative(account.lastActiveAt)}
                    </Text>
                  </Box>
                </Group>
              ))}
            </Section>
          )}

          <Section title="Recent payments">
            {load.detail.payments.length === 0 ? (
              <Text size="sm" c="dimmed">
                No payments yet.
              </Text>
            ) : (
              load.detail.payments.slice(0, RECENT_PAYMENTS).map((payment) => (
                <Group key={payment.id} justify="space-between" wrap="nowrap" gap="sm">
                  <Box miw={0}>
                    <Text size="sm" truncate>
                      {payment.description}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {formatDate(payment.paidAt ?? payment.createdAt)}
                    </Text>
                  </Box>
                  <Stack gap={2} align="flex-end">
                    <Text size="sm" fw={500} className="tabular">
                      {formatMoney(payment.amountMinor, payment.currency)}
                    </Text>
                    <Badge tone={PAYMENT_STATUS[payment.status].tone}>{PAYMENT_STATUS[payment.status].label}</Badge>
                  </Stack>
                </Group>
              ))
            )}
          </Section>

          <Group px="md" py="md" gap="xs" grow>
            {userActionsAllowed(admin, product).impersonate && (
              <ImpersonateButton productKey={product.key} user={actionUser(load.detail.user)} disabled={!product.capabilities.includes("user-actions")} />
            )}
            <UserActionsMenu productKey={product.key} user={actionUser(load.detail.user)} allowed={userActionsAllowed(admin, product)} fullWidth />
            <ButtonLink href={routes.user(product.key, userId)} rightSection={<ArrowUpRight size={15} />}>
              Full Profile
            </ButtonLink>
          </Group>
        </Box>
      )}
    </Card>
  );
}
