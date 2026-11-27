import { Code, Grid, GridCol, Group, Stack, Text, TextInput } from "@mantine/core";
import { Gift, Search } from "lucide-react";
import type { Metadata } from "next";
import { CursorPager } from "@/components/data/CursorPager";
import { SegmentLinks } from "@/components/data/SegmentLinks";
import { ConfirmActionButton } from "@/components/forms/ConfirmActionButton";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { routes } from "@/config/site";
import { statusSegments } from "@/features/customers/segments";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { ReferralSettingsFields } from "@/features/quantalog/components/ReferralSettingsFields";
import { ReferralsTable } from "@/features/quantalog/components/ReferralsTable";
import { SettingsForm } from "@/features/quantalog/components/SettingsForm";
import { saveReferralSettingsAction, setReferralCodeAction } from "@/features/quantalog/server/actions";
import { loadReferralOverview, loadReferrals, loadReferralSettings, loadTopReferrers } from "@/features/quantalog/server/queries";
import { REFERRAL_STATUSES } from "@/features/quantalog/types";
import { formatCount } from "@/lib/format";
import { hrefWith, param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Referrals" };

const STATUS_LABELS = Object.fromEntries(REFERRAL_STATUSES.map((status) => [status, status.charAt(0).toUpperCase() + status.slice(1)]));

export default async function QuantalogReferralsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("plans:read", QUANTALOG_KEY);
  const params = await searchParams;
  const q = param(params, "q")?.slice(0, 100);
  const status = REFERRAL_STATUSES.find((entry) => entry === param(params, "status"));
  const page = Math.max(1, Number(param(params, "page")) || 1);
  const [overview, settings, list, top] = await Promise.all([
    loadReferralOverview(admin),
    loadReferralSettings(admin),
    loadReferrals(admin, { q, status, page }),
    loadTopReferrers(admin),
  ]);
  const canEdit = can(admin.access, "promotions:edit", QUANTALOG_KEY);
  const path = routes.quantalog.referrals;

  return (
    <QuantalogPage title="Referrals" description="People inviting people. Rewards are discount coupons for the referrer." error={overview.ok ? undefined : overview.message}>
      {overview.ok && (
        <Stack gap="lg">
          <StatGroup label="Referral numbers">
            <Stat label="Referrals" value={formatCount(overview.data.total)} detail={`${formatCount(overview.data.codes)} people have a code`} />
            <Stat label="Waiting for a decision" value={formatCount(overview.data.pending)} detail={overview.data.flagged ? `${overview.data.flagged} flagged as suspicious` : undefined} />
            <Stat label="Rewarded" value={formatCount(overview.data.rewarded)} />
            <Stat label="Reward coupons used" value={formatCount(overview.data.couponsRedeemed)} detail={`${formatCount(overview.data.couponsReady)} not used yet`} />
          </StatGroup>

          <Grid gap="lg">
            <GridCol span={{ base: 12, lg: 8 }}>
              <Stack gap="sm">
                <Group gap="sm" wrap="wrap">
                  <SegmentLinks label="Status" active={status ?? "all"} segments={statusSegments(path, STATUS_LABELS, { q })} />
                  <form method="get">
                    <Group gap="xs" wrap="nowrap">
                      {status && <input type="hidden" name="status" value={status} />}
                      <TextInput name="q" defaultValue={q} placeholder="Email, name or code" aria-label="Search referrals" leftSection={<Search size={15} />} />
                      <SubmitButton variant="default">Search</SubmitButton>
                    </Group>
                  </form>
                </Group>
                <Card>
                  {!list.ok ? (
                    <Text size="sm" c="dimmed" p="md">
                      {list.message}
                    </Text>
                  ) : list.data.referrals.length === 0 ? (
                    <EmptyState icon={Gift} title="No referrals match" />
                  ) : (
                    <ReferralsTable referrals={list.data.referrals} canEdit={canEdit} />
                  )}
                </Card>
                {list.ok && list.data.pages > 1 && (
                  <CursorPager
                    onFirstPage={page <= 1}
                    firstHref={hrefWith(path, { q, status })}
                    nextHref={page < list.data.pages ? hrefWith(path, { q, status, page: String(page + 1) }) : null}
                  />
                )}
              </Stack>
            </GridCol>

            <GridCol span={{ base: 12, lg: 4 }}>
              <Stack gap="lg">
                {settings.ok && (
                  <SettingsForm title="Programme" action={saveReferralSettingsAction} submitLabel="Save" readOnly={!canEdit}>
                    <ReferralSettingsFields settings={settings.data} disabled={!canEdit} />
                  </SettingsForm>
                )}
                {top.ok && top.data.referrers.length > 0 && (
                  <Card>
                    <CardHeader title="Top referrers" />
                    <Stack gap={0}>
                      {top.data.referrers.map((entry) => (
                        <Group key={entry.user?.id ?? entry.code?.code} justify="space-between" wrap="nowrap" px="md" py="sm" gap="sm">
                          <div>
                            <Text size="sm" fw={500}>
                              {entry.user?.name || entry.user?.email || "Deleted account"}
                            </Text>
                            <Text size="xs" c="dimmed">
                              {entry.rewarded} of {entry.total} rewarded {entry.code && <Code>{entry.code.code}</Code>}
                            </Text>
                          </div>
                          {canEdit && entry.user && entry.code && (
                            <ConfirmActionButton
                              action={setReferralCodeAction}
                              values={{ userId: entry.user.id, active: String(!entry.code.active), label: entry.user.email }}
                              label={entry.code.active ? "Turn Off" : "Turn On"}
                              title={entry.code.active ? "Turn off this referral code?" : "Turn this referral code back on?"}
                              description={entry.code.active ? "New sign-ups with this code won't count as referrals." : "Sign-ups with this code count again."}
                              confirmLabel={entry.code.active ? "Turn Off" : "Turn On"}
                              danger={entry.code.active}
                            />
                          )}
                        </Group>
                      ))}
                    </Stack>
                  </Card>
                )}
              </Stack>
            </GridCol>
          </Grid>
        </Stack>
      )}
    </QuantalogPage>
  );
}
