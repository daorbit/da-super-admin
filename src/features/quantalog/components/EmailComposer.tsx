"use client";

import { Button, Grid, GridCol, Group, Modal, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { useId, useRef, useState } from "react";
import { EmailPreview } from "@/features/quantalog/components/EmailPreview";
import { AudienceStep, ButtonStep, ContentStep, EMAIL_LAYOUTS, type Audience } from "@/features/quantalog/components/EmailComposerSteps";
import { EmailSendPanel } from "@/features/quantalog/components/EmailSendPanel";
import { sendEmailAction, testEmailAction } from "@/features/quantalog/server/actions";
import type { QlEmailTemplate, QlSegment } from "@/features/quantalog/types";
import { useAdminAction } from "@/hooks/useAdminAction";
import { fieldError } from "@/lib/action-state";

type EmailComposerProps = { templates: QlEmailTemplate[]; segments: QlSegment[]; canSend: boolean; senderName: string; initialEmails?: string };

export function EmailComposer({ templates, segments, canSend, senderName, initialEmails }: EmailComposerProps) {
  const formId = useId();
  const form = useRef<HTMLFormElement>(null);
  const [confirming, { open, close }] = useDisclosure(false);
  const [audience, setAudience] = useState<Audience>(initialEmails ? "emails" : "segment");
  const [segment, setSegment] = useState(segments[0]?.id ?? "all");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [layout, setLayout] = useState("plain");
  const [ctaLabel, setCtaLabel] = useState("");
  const send = useAdminAction(sendEmailAction, { onSuccess: close });
  const test = useAdminAction(testEmailAction);
  const errorFor = (name: string) => fieldError(send.state, name) ?? fieldError(test.state, name);
  const chosen = segments.find((entry) => entry.id === segment);
  const goesTo = audience === "segment" ? `${chosen?.count ?? 0} people in ${chosen?.label ?? segment}` : "The addresses you listed";
  const design = `${EMAIL_LAYOUTS.find((option) => option.value === layout)?.label ?? layout}${ctaLabel ? ", with a button" : ""}`;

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
    <form id={formId} ref={form} action={send.submit}>
      <Grid gap="lg">
        <GridCol span={{ base: 12, lg: 7 }}>
          <Stack gap="lg">
            <AudienceStep
              audience={audience}
              onAudience={setAudience}
              segments={segments}
              segment={segment}
              onSegment={setSegment}
              initialEmails={initialEmails}
              emailsError={errorFor("emails")}
            />
            <ContentStep
              templates={templates}
              onTemplate={applyTemplate}
              layout={layout}
              onLayout={setLayout}
              subject={subject}
              onSubject={setSubject}
              body={body}
              onBody={setBody}
              errors={{ subject: errorFor("subject"), body: errorFor("body") }}
            />
            <ButtonStep ctaLabel={ctaLabel} onCtaLabel={setCtaLabel} />
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, lg: 5 }}>
          <Stack gap="lg">
            <EmailPreview subject={subject} body={body} layout={layout} ctaLabel={ctaLabel} recipientName={senderName} to={goesTo} />
            <EmailSendPanel goesTo={goesTo} design={design} canSend={canSend} testing={test.pending} onTest={sendTest} onSend={open} />
          </Stack>
        </GridCol>
      </Grid>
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
    </form>
  );
}
