"use client";

import { Badge, Button, Chip, Group, Input, SegmentedControl, Select, SimpleGrid, Textarea, TextInput } from "@mantine/core";
import { FileText } from "lucide-react";
import { useRef } from "react";
import { StepCard } from "@/components/ui/StepCard";
import type { QlEmailTemplate, QlSegment } from "@/features/quantalog/types";

export const EMAIL_LAYOUTS = ["plain", "welcome", "invite", "install", "feature", "offer", "upgrade"].map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}));

export type Audience = "segment" | "emails";

const NAME_TOKEN = "{{name}}";

type AudienceStepProps = {
  audience: Audience;
  onAudience: (value: Audience) => void;
  segments: QlSegment[];
  segment: string;
  onSegment: (value: string) => void;
  initialEmails?: string;
  emailsError?: string;
};

export function AudienceStep({ audience, onAudience, segments, segment, onSegment, initialEmails, emailsError }: AudienceStepProps) {
  const chosen = segments.find((entry) => entry.id === segment);
  return (
    <StepCard step={1} title="Who gets it">
      <input type="hidden" name="audience" value={audience} />
      <SegmentedControl
        fullWidth
        value={audience}
        onChange={(value) => onAudience(value as Audience)}
        data={[
          { value: "segment", label: "A group of users" },
          { value: "emails", label: "Email addresses" },
        ]}
        aria-label="Send to"
      />
      {audience === "segment" ? (
        <Select
          name="segment"
          label="Group"
          value={segment}
          onChange={(value) => value && onSegment(value)}
          data={segments.map((entry) => ({ value: entry.id, label: entry.label }))}
          description={chosen?.description}
          rightSectionWidth={110}
          rightSection={chosen && <Badge variant="light">{`${chosen.count} people`}</Badge>}
          allowDeselect={false}
          comboboxProps={{ withinPortal: true }}
        />
      ) : (
        <Textarea name="emails" label="Addresses" defaultValue={initialEmails} description="One per line, or separated by commas. Up to 200." autosize minRows={3} error={emailsError} />
      )}
    </StepCard>
  );
}

type ContentStepProps = {
  templates: QlEmailTemplate[];
  onTemplate: (id: string | null) => void;
  layout: string;
  onLayout: (value: string) => void;
  subject: string;
  onSubject: (value: string) => void;
  body: string;
  onBody: (value: string) => void;
  errors: { subject?: string; body?: string };
};

export function ContentStep({ templates, onTemplate, layout, onLayout, subject, onSubject, body, onBody, errors }: ContentStepProps) {
  const field = useRef<HTMLTextAreaElement>(null);

  const insertName = () => {
    const input = field.current;
    const start = input?.selectionStart ?? body.length;
    const end = input?.selectionEnd ?? body.length;
    onBody(`${body.slice(0, start)}${NAME_TOKEN}${body.slice(end)}`);
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + NAME_TOKEN.length, start + NAME_TOKEN.length);
    });
  };

  return (
    <StepCard
      step={2}
      title="What it says"
      actions={
        templates.length > 0 && (
          <Select
            size="xs"
            placeholder="Use a template"
            leftSection={<FileText size={14} />}
            data={templates.map((template) => ({ value: template.id, label: template.label }))}
            onChange={onTemplate}
            value={null}
            comboboxProps={{ withinPortal: true }}
            aria-label="Use a template"
            w={200}
          />
        )
      }
    >
      <Input.Wrapper label="Design">
        <input type="hidden" name="layout" value={layout} />
        <Chip.Group value={layout} onChange={(value) => onLayout(value as string)}>
          <Group gap={6} mt={6}>
            {EMAIL_LAYOUTS.map((option) => (
              <Chip key={option.value} value={option.value} size="sm" variant="outline">
                {option.label}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      </Input.Wrapper>
      <TextInput name="subject" label="Subject" value={subject} onChange={(event) => onSubject(event.currentTarget.value)} required error={errors.subject} />
      <Textarea
        ref={field}
        name="body"
        label={
          <Group component="span" justify="space-between" w="100%">
            Message
            <Button component="span" role="button" tabIndex={0} size="compact-xs" variant="light" onClick={insertName} onKeyDown={(event) => event.key === "Enter" && insertName()}>
              Insert {NAME_TOKEN}
            </Button>
          </Group>
        }
        labelProps={{ w: "100%" }}
        description={`${NAME_TOKEN} becomes each person's first name.`}
        value={body}
        onChange={(event) => onBody(event.currentTarget.value)}
        autosize
        minRows={8}
        required
        error={errors.body}
      />
    </StepCard>
  );
}

type ButtonStepProps = { ctaLabel: string; onCtaLabel: (value: string) => void };

export function ButtonStep({ ctaLabel, onCtaLabel }: ButtonStepProps) {
  return (
    <StepCard step={3} title="Button" note="Optional">
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <TextInput name="ctaLabel" label="Button text" placeholder="Open Quantalog" value={ctaLabel} onChange={(event) => onCtaLabel(event.currentTarget.value)} />
        <TextInput name="ctaHref" label="Button link" placeholder="https://" type="url" />
      </SimpleGrid>
    </StepCard>
  );
}
