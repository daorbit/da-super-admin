import { Code, Group, Text } from "@mantine/core";
import { Check, Undo2, X } from "lucide-react";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { decideReferralAction } from "@/features/quantalog/server/actions";
import type { QlPerson, QlReferral, QlReferralStatus } from "@/features/quantalog/types";
import { formatDate } from "@/lib/format";

const STATUS_TONES: Record<QlReferralStatus, BadgeTone> = { pending: "warning", rewarded: "success", rejected: "neutral", revoked: "danger" };

function Person({ person }: { person: QlPerson }) {
  if (!person)
    return (
      <Text size="sm" c="dimmed">
        Deleted account
      </Text>
    );
  return (
    <div>
      <Text size="sm" fw={500}>
        {person.name || person.email}
      </Text>
      <Text size="xs" c="dimmed">
        {person.email}
      </Text>
    </div>
  );
}

function Decisions({ referral }: { referral: QlReferral }) {
  const label = `${referral.referrer?.email ?? "?"} → ${referral.referee?.email ?? "?"}`;
  const values = { id: referral.id, label };
  if (referral.status === "pending") {
    return (
      <Group gap="xs" justify="flex-end" wrap="nowrap">
        <ConfirmActionButton
          action={decideReferralAction}
          values={{ ...values, decision: "reward" }}
          label="Reward"
          icon={<Check size={13} />}
          title="Reward this referral?"
          description="The referrer gets a discount coupon now, even if they're over the per-person limit."
          confirmLabel="Reward"
        />
        <ConfirmActionButton
          action={decideReferralAction}
          values={{ ...values, decision: "reject" }}
          label="Reject"
          icon={<X size={13} />}
          title="Reject this referral?"
          description="No reward is given. Use this for self-referrals and fake accounts."
          confirmLabel="Reject"
          danger
        />
      </Group>
    );
  }
  if (referral.status === "rewarded") {
    return (
      <ConfirmActionButton
        action={decideReferralAction}
        values={{ ...values, decision: "revoke" }}
        label="Revoke"
        icon={<Undo2 size={13} />}
        title="Revoke this reward?"
        description="The reward coupon stops working if it hasn't been used yet."
        confirmLabel="Revoke"
        danger
      />
    );
  }
  return null;
}

export function ReferralsTable({ referrals, canEdit }: { referrals: QlReferral[]; canEdit: boolean }) {
  return (
    <Table minWidth={900}>
      <THead>
        <Tr>
          <Th>Referrer</Th>
          <Th>New person</Th>
          <Th>Code</Th>
          <Th>Status</Th>
          <Th>Date</Th>
          {canEdit && <Th ta="right">Actions</Th>}
        </Tr>
      </THead>
      <TBody>
        {referrals.map((referral) => (
          <Tr key={referral.id}>
            <Td>
              <Person person={referral.referrer} />
            </Td>
            <Td>
              <Person person={referral.referee} />
            </Td>
            <Td>
              <Code>{referral.code}</Code>
              {referral.coupon && (
                <Text size="xs" c="dimmed">
                  Reward {referral.coupon.code}
                </Text>
              )}
            </Td>
            <Td>
              <Group gap={6}>
                <Badge tone={STATUS_TONES[referral.status]}>{referral.status}</Badge>
                {referral.flagged && <Badge tone="danger">Flagged</Badge>}
              </Group>
            </Td>
            <Td>
              <Text size="sm" c="dimmed">
                {formatDate(referral.rewardedAt ?? referral.createdAt)}
              </Text>
            </Td>
            {canEdit && (
              <Td>
                <Decisions referral={referral} />
              </Td>
            )}
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
