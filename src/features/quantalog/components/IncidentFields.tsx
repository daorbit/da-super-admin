"use client";

import { Checkbox, MultiSelect, Select, SimpleGrid, Stack, Textarea, TextInput } from "@mantine/core";
import { INCIDENT_IMPACTS, INCIDENT_STATUSES, type QlComponent } from "@/features/quantalog/types";

export const INCIDENT_STATUS_LABELS: Record<(typeof INCIDENT_STATUSES)[number], string> = {
  investigating: "Investigating",
  identified: "Identified",
  monitoring: "Monitoring",
  resolved: "Resolved",
  scheduled: "Scheduled",
  in_progress: "In progress",
  completed: "Completed",
};

const IMPACT_LABELS: Record<(typeof INCIDENT_IMPACTS)[number], string> = {
  minor: "Minor: some things are slow or failing",
  major: "Major: a service is down",
  maintenance: "Planned maintenance",
};

const statusOptions = INCIDENT_STATUSES.map((status) => ({ value: status, label: INCIDENT_STATUS_LABELS[status] }));

function NotifyField() {
  return <Checkbox name="notify" label="Email status page subscribers" defaultChecked />;
}

export function IncidentFields({ components }: { components: QlComponent[] }) {
  return (
    <Stack gap="sm">
      <TextInput name="title" label="Title" placeholder="Reports are delayed" required data-autofocus />
      <SimpleGrid cols={2} spacing="sm">
        <Select name="impact" label="Impact" defaultValue="minor" data={INCIDENT_IMPACTS.map((impact) => ({ value: impact, label: IMPACT_LABELS[impact] }))} comboboxProps={{ withinPortal: true }} />
        <Select name="status" label="Status" defaultValue="investigating" data={statusOptions} comboboxProps={{ withinPortal: true }} />
      </SimpleGrid>
      <MultiSelect name="components" label="Affected parts" data={components.map((component) => ({ value: component.id, label: component.name }))} comboboxProps={{ withinPortal: true }} />
      <Textarea name="body" label="What's happening" autosize minRows={3} required />
      <NotifyField />
    </Stack>
  );
}

export function IncidentUpdateFields({ status }: { status: string }) {
  return (
    <Stack gap="sm">
      <Select name="status" label="Status" defaultValue={status} data={statusOptions} comboboxProps={{ withinPortal: true }} />
      <Textarea name="body" label="Update" autosize minRows={3} required data-autofocus />
      <NotifyField />
    </Stack>
  );
}
