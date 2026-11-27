import { Stack } from "@mantine/core";
import type { Metadata } from "next";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { DemoLimitFields } from "@/features/quantalog/components/DemoLimitFields";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { SettingsForm } from "@/features/quantalog/components/SettingsForm";
import { setDemoLimitAction } from "@/features/quantalog/server/actions";
import { loadDemo } from "@/features/quantalog/server/queries";
import { formatCount, formatDateTime } from "@/lib/format";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Demo" };

export default async function QuantalogDemoPage() {
  const admin = await requirePermission("config:read", QUANTALOG_KEY);
  const demo = await loadDemo(admin);
  const canEdit = can(admin.access, "config:edit", QUANTALOG_KEY);

  return (
    <QuantalogPage title="Demo" description="The read-only demo workspace on Quantalog's site, and how often one visitor can open it." error={demo.ok ? undefined : demo.message}>
      {demo.ok && (
        <Stack gap="lg">
          <StatGroup label="Demo usage, last 24 hours">
            <Stat label="Demo sessions" value={formatCount(demo.data.today)} detail={`Since ${formatDateTime(demo.data.since)}`} />
            <Stat label="Visitors" value={formatCount(demo.data.activeIps)} detail="Distinct addresses" />
            <Stat label="Turned away" value={formatCount(demo.data.blocked)} detail="Over the daily limit" />
            <Stat label="Daily limit" value={formatCount(demo.data.limit)} detail="Per address" />
          </StatGroup>
          <SettingsForm title="Daily limit" action={setDemoLimitAction} submitLabel="Save Limit" readOnly={!canEdit}>
            <DemoLimitFields limit={demo.data.limit} disabled={!canEdit} />
          </SettingsForm>
        </Stack>
      )}
    </QuantalogPage>
  );
}
