import { Group, Text } from "@mantine/core";
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { AddonFields, addonTypeLabel } from "@/features/quantalog/components/AddonFields";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { deleteAddonAction, saveAddonAction } from "@/features/quantalog/server/actions";
import { loadAddons } from "@/features/quantalog/server/queries";
import { formatCount } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Add-on Packs" };

export default async function QuantalogAddonsPage() {
  const admin = await requirePermission("plans:read", QUANTALOG_KEY);
  const addons = await loadAddons(admin);
  const canEdit = can(admin.access, "plans:edit", QUANTALOG_KEY);

  return (
    <QuantalogPage
      title="Add-on packs"
      description="One-time packs a workspace can buy on top of its plan."
      error={addons.ok ? undefined : addons.message}
      actions={
        canEdit && (
          <ConfirmActionButton
            action={saveAddonAction}
            values={{}}
            label="New Pack"
            icon={<Plus size={15} />}
            variant="filled"
            size="sm"
            title="New add-on pack"
            description="It shows up for sale straight away if On sale is ticked."
            confirmLabel="Create Pack"
          >
            <AddonFields />
          </ConfirmActionButton>
        )
      }
    >
      {addons.ok && (
        <Card>
          {addons.data.length === 0 ? (
            <EmptyState icon={Package} title="No add-on packs yet" />
          ) : (
            <Table minWidth={760}>
              <THead>
                <Tr>
                  <Th>Pack</Th>
                  <Th>Adds</Th>
                  <Th ta="right">Price</Th>
                  <Th>Status</Th>
                  {canEdit && <Th ta="right">Actions</Th>}
                </Tr>
              </THead>
              <TBody>
                {addons.data.map((addon) => (
                  <Tr key={addon._id}>
                    <Td>
                      <Text size="sm" fw={600}>
                        {addon.name}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {addon.slug}
                      </Text>
                    </Td>
                    <Td>
                      <Text size="sm">
                        {formatCount(addon.quantity)} {addonTypeLabel(addon.type)}
                      </Text>
                    </Td>
                    <Td ta="right">
                      <Text size="sm" className="tabular">
                        {formatMoney(Math.round(addon.price.INR * 100), "INR")}
                      </Text>
                      <Text size="xs" c="dimmed" className="tabular">
                        {formatMoney(Math.round(addon.price.USD * 100), "USD")}
                      </Text>
                    </Td>
                    <Td>
                      <Badge tone={addon.active ? "success" : "neutral"} dot>
                        {addon.active ? "On sale" : "Hidden"}
                      </Badge>
                    </Td>
                    {canEdit && (
                      <Td>
                        <Group gap="xs" justify="flex-end" wrap="nowrap">
                          <ConfirmActionButton
                            action={saveAddonAction}
                            values={{ id: addon._id }}
                            label="Edit"
                            icon={<Pencil size={13} />}
                            title={`Edit ${addon.name}`}
                            description="Changes apply to new purchases. Packs already bought are unaffected."
                            confirmLabel="Save Pack"
                          >
                            <AddonFields addon={addon} />
                          </ConfirmActionButton>
                          <ConfirmActionButton
                            action={deleteAddonAction}
                            values={{ id: addon._id, label: addon.name }}
                            label="Delete"
                            icon={<Trash2 size={13} />}
                            title={`Delete ${addon.name}?`}
                            description="It disappears from sale. To pause it instead, edit it and untick On sale."
                            confirmLabel="Delete"
                            danger
                          />
                        </Group>
                      </Td>
                    )}
                  </Tr>
                ))}
              </TBody>
            </Table>
          )}
        </Card>
      )}
    </QuantalogPage>
  );
}
