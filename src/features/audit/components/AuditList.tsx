import { Code, Text } from "@mantine/core";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { AuditChange } from "@/features/audit/components/AuditChange";
import { formatDateTime } from "@/lib/format";
import { auditActionLabel } from "@/server/audit/actions";
import type { AuditRow } from "@/server/audit/queries";

const OUTCOME_TONES: Record<AuditRow["outcome"], BadgeTone> = { ok: "neutral", denied: "warning", failed: "danger" };
const OUTCOME_LABELS: Record<AuditRow["outcome"], string> = { ok: "Done", denied: "Refused", failed: "Failed" };

function actorLabel(row: AuditRow) {
  if (row.actor.type === "system") return `System (${row.actor.id || "job"})`;
  return row.actor.email || row.actor.id || "Unknown";
}

export function AuditList({ rows, compact = false }: { rows: AuditRow[]; compact?: boolean }) {
  return (
    <Table minWidth={compact ? 560 : 820}>
      <THead>
        <Tr>
          <Th>When</Th>
          <Th>Who</Th>
          <Th>What</Th>
          {!compact && <Th>Details</Th>}
          <Th>Result</Th>
        </Tr>
      </THead>
      <TBody>
        {rows.map((row) => (
          <Tr key={row.id}>
            <Td>
              <Text size="sm" c="dimmed" className="tabular">
                {formatDateTime(row.at)}
              </Text>
            </Td>
            <Td maw={220}>
              <Text size="sm" truncate>
                {actorLabel(row)}
              </Text>
            </Td>
            <Td>
              <Text size="sm">{auditActionLabel(row.action)}</Text>
              {[row.target.label, row.product].filter(Boolean).length ? (
                <Text size="xs" c="dimmed">
                  {[row.target.label, row.product].filter(Boolean).join(" · ")}
                </Text>
              ) : (
                <Code fz="xs">{row.action}</Code>
              )}
            </Td>
            {!compact && (
              <Td>
                <AuditChange before={row.before} after={row.after} reason={row.reason} ip={row.ip} seq={row.seq} />
              </Td>
            )}
            <Td>
              <Badge tone={OUTCOME_TONES[row.outcome]}>{OUTCOME_LABELS[row.outcome]}</Badge>
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
