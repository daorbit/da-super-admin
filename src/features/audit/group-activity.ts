import type { AuditRow } from "@/server/audit/queries";

export type ActivityGroup = { row: AuditRow; count: number };

const sameEvent = (a: AuditRow, b: AuditRow) =>
  a.actor.type === b.actor.type && a.actor.id === b.actor.id && a.action === b.action && a.target.id === b.target.id && a.outcome === b.outcome;

export function groupActivity(rows: AuditRow[], limit: number): ActivityGroup[] {
  const groups: ActivityGroup[] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    if (last && sameEvent(last.row, row)) last.count += 1;
    else groups.push({ row, count: 1 });
  }
  return groups.slice(0, limit);
}
