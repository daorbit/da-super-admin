import { Stack } from "@mantine/core";
import type { Metadata } from "next";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { OpsAlertFields } from "@/features/quantalog/components/OpsAlertFields";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { SettingsForm } from "@/features/quantalog/components/SettingsForm";
import { TestAlertButton } from "@/features/quantalog/components/TestAlertButton";
import { saveOpsAlertsAction } from "@/features/quantalog/server/actions";
import { loadOpsAlerts } from "@/features/quantalog/server/queries";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "System Alerts" };

export default async function QuantalogAlertsPage() {
  const admin = await requirePermission("config:read", QUANTALOG_KEY);
  const alerts = await loadOpsAlerts(admin);
  const canEdit = can(admin.access, "config:edit", QUANTALOG_KEY);

  return (
    <QuantalogPage title="System alerts" description="Where Quantalog sends its own problems: failed jobs, outages and errors." error={alerts.ok ? undefined : alerts.message}>
      {alerts.ok && (
        <Stack gap="lg">
          <StatGroup label="Alert delivery">
            <Stat label="Alerts" value={alerts.data.enabled ? "On" : "Off"} />
            <Stat label="Telegram chat" value={alerts.data.chatId || "Not set"} />
            <Stat label="Bot" value={alerts.data.botTokenMask ? "Own bot" : alerts.data.usesPlatformBot ? "Quantalog bot" : "None"} detail={alerts.data.envConfigured ? "Fallback set in the environment" : undefined} />
          </StatGroup>
          <SettingsForm
            title="Telegram delivery"
            action={saveOpsAlertsAction}
            submitLabel="Save Settings"
            readOnly={!canEdit}
            extraActions={<TestAlertButton />}
          >
            <OpsAlertFields settings={alerts.data} disabled={!canEdit} />
          </SettingsForm>
        </Stack>
      )}
    </QuantalogPage>
  );
}
