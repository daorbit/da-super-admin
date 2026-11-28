import { Stack, Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { FactsList } from "@/components/ui/FactsList";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { PxPlanBadge } from "@/features/pexlora/components/PexloraBadges";
import { pexloraCopy } from "@/features/pexlora/copy";
import { PX_FILE_KIND_LABELS, PX_PLAN_LABELS, PX_PURCHASE_STATUS, type PxPerks, type PxPurchase, type PxUser } from "@/features/pexlora/types";
import { formatBytes, formatDate } from "@/lib/format";
import { formatMoney } from "@/lib/money";

const SHOWN_KINDS = ["image", "pdf", "audio", "video"] as const;
const MB = 1024 * 1024;

function planNote(user: PxUser) {
  if (!user.plan) return user.lapsedPlan ? "Their Pro pass has ended." : "No Pro pass.";
  return user.plan.expiresAt ? `Pro until ${formatDate(user.plan.expiresAt)}.` : "Pro for life.";
}

function perksName(user: PxUser) {
  if (user.plan) return "Pro perks";
  return user.role === "super_admin" ? "Pro perks (super admin)" : "Free perks";
}

function Perks({ user, perks }: { user: PxUser; perks: PxPerks }) {
  return (
    <Stack gap={2}>
      <Text size="sm" fw={500}>
        {perksName(user)}
      </Text>
      <Text size="xs" c="dimmed">
        {SHOWN_KINDS.map((kind) => `${PX_FILE_KIND_LABELS[kind]} ${formatBytes(perks.localSizeLimitsMb[kind] * MB)}`).join(" · ")}
      </Text>
      <Text size="xs" c="dimmed">
        {perks.filesPerBatch} files per batch · {perks.parallelJobs} at a time
      </Text>
    </Stack>
  );
}

function Reference({ label, value }: { label: string; value: string }) {
  return (
    <Text size="xs" c="dimmed" ff="monospace" truncate>
      {label}: {value}
    </Text>
  );
}

function PurchasesTable({ purchases }: { purchases: PxPurchase[] }) {
  return (
    <Table minWidth={720}>
      <THead>
        <Tr>
          <Th>Pass</Th>
          <Th ta="right">Amount</Th>
          <Th>Status</Th>
          <Th>Dates</Th>
          <Th>Razorpay</Th>
        </Tr>
      </THead>
      <TBody>
        {purchases.map((purchase) => {
          const status = PX_PURCHASE_STATUS[purchase.status];
          return (
            <Tr key={purchase.id}>
              <Td>
                <Text size="sm" fw={500}>
                  {PX_PLAN_LABELS[purchase.plan] ?? purchase.plan}
                </Text>
              </Td>
              <Td ta="right">
                <Text size="sm" className="tabular">
                  {formatMoney(purchase.amount, purchase.currency)}
                </Text>
              </Td>
              <Td>
                <Badge tone={status.tone}>{status.label}</Badge>
              </Td>
              <Td>
                <Text size="xs" c="dimmed">
                  {[
                    `Created ${formatDate(purchase.createdAt)}`,
                    purchase.paidAt && `Paid ${formatDate(purchase.paidAt)}`,
                    purchase.refundedAt && `Refunded ${formatDate(purchase.refundedAt)}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              </Td>
              <Td maw={260}>
                <Reference label="Order" value={purchase.orderId} />
                {purchase.paymentId && <Reference label="Payment" value={purchase.paymentId} />}
              </Td>
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}

export function PexloraPlanCard({ user, perks, purchases }: { user: PxUser; perks: PxPerks; purchases: PxPurchase[] }) {
  return (
    <Card id="billing">
      <CardHeader title={pexloraCopy.planTitle} description={pexloraCopy.planDescription} />
      <FactsList
        facts={[
          {
            label: "Current plan",
            value: (
              <Stack gap={4} align="flex-start">
                <PxPlanBadge user={user} showEnd={false} />
                <Text size="xs" c="dimmed">
                  {planNote(user)}
                </Text>
              </Stack>
            ),
          },
          { label: "Perks", value: <Perks user={user} perks={perks} /> },
        ]}
      />
      {purchases.length ? (
        <PurchasesTable purchases={purchases} />
      ) : (
        <Text size="sm" c="dimmed" p="md">
          No purchases yet.
        </Text>
      )}
    </Card>
  );
}
