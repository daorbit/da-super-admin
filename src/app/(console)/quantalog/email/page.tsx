import { Alert, Stack } from "@mantine/core";
import { MailWarning } from "lucide-react";
import type { Metadata } from "next";
import { Stat, StatGroup } from "@/components/ui/Stat";
import { EmailComposer } from "@/features/quantalog/components/EmailComposer";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { loadEmailStatus, loadEmailTemplates, loadSegments } from "@/features/quantalog/server/queries";
import { formatCount } from "@/lib/format";
import { param, type SearchParams } from "@/lib/search-params";
import { requirePermission } from "@/server/auth/current-admin";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";
import { can } from "@/server/rbac/access";

export const metadata: Metadata = { title: "Email" };

export default async function QuantalogEmailPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const admin = await requirePermission("users:read", QUANTALOG_KEY);
  const to = param(await searchParams, "to")?.slice(0, 254);
  const [status, templates, segments] = await Promise.all([loadEmailStatus(admin), loadEmailTemplates(admin), loadSegments(admin)]);
  const canSend = can(admin.access, "users:email", QUANTALOG_KEY);

  return (
    <QuantalogPage
      title="Email"
      description="Email Quantalog users or anyone else. People with an account also see the message in their dashboard."
      error={status.ok ? undefined : status.message}
    >
      {status.ok && (
        <Stack gap="lg">
          {!status.data.configured && (
            <Alert color="orange" variant="light" radius="lg" icon={<MailWarning size={18} />} title="Email isn't set up in Quantalog">
              Set SMTP_USER and SMTP_PASS in Quantalog&apos;s environment before sending.
            </Alert>
          )}
          {segments.ok && (
            <StatGroup label="Who you can reach">
              {segments.data.segments.map((segment) => (
                <Stat key={segment.id} label={segment.label} value={formatCount(segment.count)} detail={segment.description} />
              ))}
            </StatGroup>
          )}
          <EmailComposer initialEmails={to} templates={templates.ok ? templates.data.templates : []} segments={segments.ok ? segments.data.segments : []} canSend={canSend && status.data.configured} />
        </Stack>
      )}
    </QuantalogPage>
  );
}
