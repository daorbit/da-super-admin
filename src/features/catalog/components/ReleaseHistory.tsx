import { Text } from "@mantine/core";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import classes from "@/components/ui/ui.module.css";
import { catalogCopy } from "@/features/catalog/copy";
import { formatDateTime } from "@/lib/format";
import type { ReleaseSummary } from "@/server/catalog/catalog.types";

const CHECKSUM_SHOWN = 12;

export function ReleaseHistory({ releases }: { releases: ReleaseSummary[] }) {
  return (
    <Card>
      <CardHeader title={catalogCopy.releasesTitle} description={catalogCopy.releasesDescription} />
      <Table minWidth={640}>
        <THead>
          <Tr>
            <Th>Version</Th>
            <Th>Why</Th>
            <Th>By</Th>
            <Th>Published</Th>
            <Th>Checksum</Th>
          </Tr>
        </THead>
        <TBody>
          {releases.map((release) => (
            <Tr key={release.version}>
              <Td>
                <Badge tone="neutral">{catalogCopy.version(release.version)}</Badge>
              </Td>
              <Td>
                <Text size="sm">{catalogCopy.reasons[release.reason]}</Text>
              </Td>
              <Td>
                <Text size="sm" c="dimmed">
                  {release.publishedBy || "system"}
                </Text>
              </Td>
              <Td>
                <Text size="sm" c="dimmed" className="tabular">
                  {formatDateTime(release.publishedAt)}
                </Text>
              </Td>
              <Td>
                <Text size="xs" c="dimmed" className={classes.mono}>
                  {release.checksum.slice(0, CHECKSUM_SHOWN)}
                </Text>
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>
    </Card>
  );
}
