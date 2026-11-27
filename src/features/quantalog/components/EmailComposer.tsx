"use client";

import { Button, Group, Modal, SegmentedControl, Select, SimpleGrid, Stack, Text, Textarea, TextInput } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Send, TestTube2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Card, CardBody, CardFooter, CardHeader } from "@/components/ui/Card";
import { sendEmailAction, testEmailAction } from "@/features/quantalog/server/actions";
import type { QlEmailTemplate, QlSegment } from "@/features/quantalog/types";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";

const LAYOUTS = ["plain", "welcome", "invite", "install", "feature", "offer", "upgrade"].map((value) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1) }));

type EmailComposerProps = { templates: QlEmailTemplate[]; segments: QlSegment[]; canSend: boolean; initialEmails?: string };

export function EmailComposer({ templates, segments, canSend, initialEmails }: EmailComposerProps) {
  const formId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [confirming, { open, close }] = useDisclosure(false);
  const [audience, setAudience] = useState<"segment" | "emails">(initialEmails ? "emails" : "segment");
  const [segment, setSegment] = useState(segments[0]?.id ?? "all");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [layout, setLayout] = useState("plain");
  const send = useAdminAction(sendEmailAction, { onSuccess: close });
  const test = useAdminAction(testEmailAction);
  const errorFor = (name: string) => fieldError(send.state, name) ?? fieldError(test.state, name);
  const chosen = segments.find((entry) => entry.id === segment);

  const applyTemplate = (id: string | null) => {
    const template = templates.find((entry) => entry.id === id);
    if (!template) return;
    setSubject(template.subject);
    setBody(template.body);
    setLayout(template.layout);
    if (segments.some((entry) => entry.id === template.segment)) {
      setAudience("segment");
      setSegment(template.segment);
    }
  };

  const sendTest = () => {
    if (form.current) test.submit(new FormData(form.current));
  };

  return (
    <Card>
      <CardHeader title="New email" description="Write {{name}} to use each person's first name." />
      <form id={formId} ref={form} action={send.submit}>
        <input type="hidden" name="audience" value={audience} />
        <CardBody>
          <Stack gap="md">
            {templates.length > 0 && (
              <Select label="Start from a template" placeholder="Choose one" data={templates.map((template) => ({ value: template.id, label: template.label }))} onChange={applyTemplate} clearable comboboxProps={{ withinPortal: true }} maw={420} />
            )}
            <Stack gap={6}>
              <Text size="sm" fw={500}>
                Send to
              </Text>
              <SegmentedControl
                value={audience}
                onChange={(value) => setAudience(value as "segment" | "emails")}
                data={[
                  { value: "segment", label: "A group of users" },
                  { value: "emails", label: "Email addresses" },
                ]}
                maw={420}
              />
            </Stack>
            {audience === "segment" ? (
              <Select
                name="segment"
                label="Group"
                value={segment}
                onChange={(value) => value && setSegment(value)}
                data={segments.map((entry) => ({ value: entry.id, label: `${entry.label} (${entry.count})` }))}
                description={chosen?.description}
                allowDeselect={false}
                comboboxProps={{ withinPortal: true }}
                maw={420}
              />
            ) : (
              <Textarea
                name="emails"
                label="Addresses"
                defaultValue={initialEmails}
                description="One per line, or separated by commas. Up to 200."
                autosize
                minRows={3}
                error={errorFor("emails")}
              />
            )}
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
              <TextInput name="subject" label="Subject" value={subject} onChange={(event) => setSubject(event.currentTarget.value)} required error={errorFor("subject")} />
              <Select name="layout" label="Design" value={layout} onChange={(value) => value && setLayout(value)} data={LAYOUTS} allowDeselect={false} comboboxProps={{ withinPortal: true }} />
            </SimpleGrid>
            <Textarea name="body" label="Message" value={body} onChange={(event) => setBody(event.currentTarget.value)} autosize minRows={8} required error={errorFor("body")} />
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <TextInput name="ctaLabel" label="Button text" placeholder="Open Quantalog" description="Optional" />
              <TextInput name="ctaHref" label="Button link" placeholder="https://" description="Optional" />
            </SimpleGrid>
          </Stack>
        </CardBody>
        {canSend && (
          <CardFooter note="A test goes to your own email.">
            <Button variant="default" leftSection={<TestTube2 size={15} />} loading={test.pending} onClick={sendTest}>
              Send Test
            </Button>
            <Button leftSection={<Send size={15} />} onClick={open}>
              Send
            </Button>
          </CardFooter>
        )}
      </form>
      <Modal opened={confirming} onClose={close} title="Send this email?" size="sm">
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            {audience === "segment" ? `It goes to ${chosen?.count ?? 0} people in "${chosen?.label ?? segment}" right away.` : "It goes to every address you listed right away."} This can&apos;t be undone.
          </Text>
          <Group justify="flex-end" gap="xs">
            <Button variant="default" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" form={formId} loading={send.pending}>
              Send Now
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Card>
  );
}
