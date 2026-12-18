import { Text } from "@mantine/core";
import { Table, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { PexloraFormatChange } from "@/features/pexlora/components/PexloraFormatChange";
import type { PxFileEvent } from "@/features/pexlora/types";
import { formatBytes, formatCount, formatDateTime } from "@/lib/format";

export function PexloraRecentFilesTable({ events }: { events: PxFileEvent[] }) {
  return (
    <Table minWidth={680}>
      <THead>
        <Tr>
          <Th>When</Th>
          <Th>Tool</Th>
          <Th>File type</Th>
          <Th ta="right">Files</Th>
          <Th ta="right">Size before</Th>
          <Th ta="right">Size after</Th>
        </Tr>
      </THead>
      <TBody>
        {events.map((event) => (
          <Tr key={event.id}>
            <Td>
              <Text size="sm">{formatDateTime(event.at)}</Text>
            </Td>
            <Td>
              <Text size="sm">{event.tool}</Text>
            </Td>
            <Td>
              <PexloraFormatChange from={event.from} to={event.to} />
            </Td>
            <Td ta="right">
              <Text size="sm" className="tabular">
                {formatCount(event.files)}
              </Text>
            </Td>
            <Td ta="right">
              <Text size="sm" className="tabular">
                {formatBytes(event.inputBytes)}
              </Text>
            </Td>
            <Td ta="right">
              <Text size="sm" className="tabular">
                {formatBytes(event.outputBytes)}
              </Text>
            </Td>
          </Tr>
        ))}
      </TBody>
    </Table>
  );
}
