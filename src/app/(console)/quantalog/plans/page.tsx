import { Stack } from "@mantine/core";
import { RefreshCw } from "lucide-react";
import type { Metadata } from "next";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { PlanPricesForm } from "@/features/quantalog/components/PlanPricesForm";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { syncCurrencyAction } from "@/features/quantalog/server/actions";
import { loadFx, loadPlans } from "@/features/quantalog/server/queries";
import { formatDateTime } from "@/lib/format";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Plans" };

export default async function QuantalogPlansPage() {
  const admin = await requirePermission("plans:read", QUANTALOG_KEY);
  const [plans, fx] = await Promise.all([loadPlans(admin), loadFx(admin)]);
  const canEdit = can(admin.access, "plans:edit", QUANTALOG_KEY);
  const usd = fx.ok ? fx.data.snapshot?.rates?.USD : undefined;

  return (
    <QuantalogPage
      title="Plans"
      description="What each Quantalog plan costs. Limits and features stay in Quantalog's code."
      error={plans.ok ? undefined : plans.message}
      actions={
        can(admin.access, "plans:publish", QUANTALOG_KEY) && (
          <ConfirmActionButton
            action={syncCurrencyAction}
            values={{}}
            label="Re-price from Exchange Rates"
            icon={<RefreshCw size={14} />}
            size="sm"
            title="Re-price every plan?"
            description="Every non-INR price is recalculated from today's exchange rate, based on the INR price. Paying customers keep what they already paid."
            confirmLabel="Re-price"
          />
        )
      }
    >
      {plans.ok && (
        <Stack gap="lg">
          {fx.ok && (
            <StatGroup label="Exchange rates">
              <Stat label="Rates" value={fx.data.configured ? "Connected" : "Not set up"} detail={`Base currency ${fx.data.base}`} />
              <Stat label="1 INR in USD" value={usd ? usd.toFixed(4) : "—"} />
              <Stat label="Last fetched" value={fx.data.snapshot?.fetchedAt ? formatDateTime(fx.data.snapshot.fetchedAt) : "—"} />
            </StatGroup>
          )}
          {plans.data.map((plan) => (
            <PlanPricesForm key={plan.slug} plan={plan} canEdit={canEdit} />
          ))}
        </Stack>
      )}
    </QuantalogPage>
  );
}
