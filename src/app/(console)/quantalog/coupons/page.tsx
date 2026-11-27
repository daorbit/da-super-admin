import { Code, Group, Text } from "@mantine/core";
import { Pencil, Plus, Ticket, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { CouponFields } from "@/features/quantalog/components/CouponFields";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { deleteCouponAction, saveCouponAction } from "@/features/quantalog/server/actions";
import { loadCoupons } from "@/features/quantalog/server/queries";
import type { QlCoupon } from "@/features/quantalog/types";
import { formatDate } from "@/lib/format";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Coupons" };

function couponState(coupon: QlCoupon) {
  if (!coupon.active) return { tone: "neutral" as const, label: "Off" };
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) return { tone: "warning" as const, label: "Ended" };
  return { tone: "success" as const, label: "Live" };
}

export default async function QuantalogCouponsPage() {
  const admin = await requirePermission("plans:read", QUANTALOG_KEY);
  const coupons = await loadCoupons(admin);
  const canEdit = can(admin.access, "promotions:edit", QUANTALOG_KEY);

  return (
    <QuantalogPage
      title="Coupons"
      description="Percent-off codes customers enter at checkout. Referral reward coupons are managed under Referrals."
      error={coupons.ok ? undefined : coupons.message}
      actions={
        canEdit && (
          <ConfirmActionButton
            action={saveCouponAction}
            values={{}}
            label="New Coupon"
            icon={<Plus size={15} />}
            variant="filled"
            size="sm"
            title="New coupon"
            description="Customers can use it as soon as it's saved."
            confirmLabel="Create Coupon"
          >
            <CouponFields />
          </ConfirmActionButton>
        )
      }
    >
      {coupons.ok && (
        <Card>
          {coupons.data.length === 0 ? (
            <EmptyState icon={Ticket} title="No coupons yet" />
          ) : (
            <Table minWidth={720}>
              <THead>
                <Tr>
                  <Th>Code</Th>
                  <Th ta="right">Discount</Th>
                  <Th>Ends</Th>
                  <Th ta="right">Uses</Th>
                  <Th>Status</Th>
                  {canEdit && <Th ta="right">Actions</Th>}
                </Tr>
              </THead>
              <TBody>
                {coupons.data.map((coupon) => {
                  const state = couponState(coupon);
                  return (
                    <Tr key={coupon._id}>
                      <Td>
                        <Code fw={600}>{coupon.code}</Code>
                      </Td>
                      <Td ta="right">
                        <Text size="sm" className="tabular">
                          {coupon.percentOff}%
                        </Text>
                      </Td>
                      <Td>
                        <Text size="sm" c="dimmed">
                          {coupon.expiresAt ? formatDate(coupon.expiresAt) : "No end date"}
                        </Text>
                      </Td>
                      <Td ta="right">
                        <Text size="sm" className="tabular">
                          {coupon.uses ?? 0}
                        </Text>
                      </Td>
                      <Td>
                        <Badge tone={state.tone} dot>
                          {state.label}
                        </Badge>
                      </Td>
                      {canEdit && (
                        <Td>
                          <Group gap="xs" justify="flex-end" wrap="nowrap">
                            <ConfirmActionButton
                              action={saveCouponAction}
                              values={{ id: coupon._id }}
                              label="Edit"
                              icon={<Pencil size={13} />}
                              title={`Edit ${coupon.code}`}
                              description="Changes apply to the next checkout that uses this code."
                              confirmLabel="Save Coupon"
                            >
                              <CouponFields coupon={coupon} />
                            </ConfirmActionButton>
                            <ConfirmActionButton
                              action={deleteCouponAction}
                              values={{ id: coupon._id, label: coupon.code }}
                              label="Delete"
                              icon={<Trash2 size={13} />}
                              title={`Delete ${coupon.code}?`}
                              description="The code stops working. Discounts already given are kept."
                              confirmLabel="Delete"
                              danger
                            />
                          </Group>
                        </Td>
                      )}
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          )}
        </Card>
      )}
    </QuantalogPage>
  );
}
