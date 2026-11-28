import { Stack } from "@mantine/core";
import type { ReactNode } from "react";
import { ConnectorNotice } from "@/components/feedback/ConnectorNotice";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { QUANTALOG_KEY } from "@/server/connectors/quantalog-admin";

type QuantalogPageProps = { title: string; description: string; actions?: ReactNode; error?: string; children?: ReactNode };

export function QuantalogPage({ title, description, actions, error, children }: QuantalogPageProps) {
  return (
    <Stack gap="lg">
      <PageHeader refreshable title={title} description={description} actions={!error && actions} />
      {error ? (
        <Card>
          <ConnectorNotice productName="Quantalog" productKey={QUANTALOG_KEY} message={error} />
        </Card>
      ) : (
        children
      )}
    </Stack>
  );
}
