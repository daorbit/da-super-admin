import { Alert, Badge, Stack } from "@mantine/core";
import { MailWarning } from "lucide-react";
import type { Metadata } from "next";
import { EmailComposer } from "@/features/quantalog/components/EmailComposer";
import { QuantalogPage } from "@/features/quantalog/components/QuantalogPage";
import { loadEmailStatus, loadEmailTemplates, loadSegments } from "@/features/quantalog/server/queries";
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
  const configured = status.ok && status.data.configured;
  const sender = status.ok && status.data.from ? `Sent from ${status.data.from}.` : "";

  return (
    <QuantalogPage
      title="Email"
      description={`Write to Quantalog users or anyone else. People with an account also see it in their dashboard. ${sender}`.trim()}
      error={status.ok ? undefined : status.message}
      actions={
        <Badge size="lg" variant="light" color={configured ? "teal" : "orange"}>
          {configured ? "Sending is set up" : "Sending isn't set up"}
        </Badge>
      }
    >
      {status.ok && (
        <Stack gap="lg">
          {!configured && (
            <Alert color="orange" variant="light" radius="lg" icon={<MailWarning size={18} />} title="Email isn't set up in Quantalog">
              Set SMTP_USER and SMTP_PASS in Quantalog&apos;s environment before sending.
            </Alert>
          )}
          <EmailComposer
            initialEmails={to}
            templates={templates.ok ? templates.data.templates : []}
            segments={segments.ok ? segments.data.segments : []}
            canSend={canSend && configured}
            senderName={admin.name}
          />
        </Stack>
      )}
    </QuantalogPage>
  );
}
