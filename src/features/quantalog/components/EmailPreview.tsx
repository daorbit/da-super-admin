"use client";

import { SegmentedControl, Stack, Text } from "@mantine/core";
import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/Card";
import classes from "@/features/quantalog/components/email.module.css";

const EYEBROWS: Record<string, string> = {
  welcome: "Welcome to Quantalog",
  invite: "You're invited",
  install: "Get set up",
  feature: "New in Quantalog",
  offer: "A special offer",
  upgrade: "Upgrade your plan",
};

const DEVICES = [
  { value: "desktop", label: "Desktop" },
  { value: "phone", label: "Phone" },
];

type EmailPreviewProps = { subject: string; body: string; layout: string; ctaLabel: string; recipientName: string; to: string };

export function EmailPreview({ subject, body, layout, ctaLabel, recipientName, to }: EmailPreviewProps) {
  const [device, setDevice] = useState("desktop");
  const firstName = recipientName.split(/\s+/)[0] || "there";
  const paragraphs = body.replaceAll("{{name}}", firstName).split(/\n\s*\n/).filter((part) => part.trim());
  const eyebrow = EYEBROWS[layout];

  return (
    <Card>
      <CardHeader
        title="Preview"
        description="Close to what people see. Send a test for the exact email."
        actions={<SegmentedControl size="xs" value={device} onChange={setDevice} data={DEVICES} aria-label="Preview size" />}
      />
      <Stack gap={2} px="md" py="sm">
        <Text size="xs" c="dimmed">
          To {to}
        </Text>
        <Text size="sm" fw={600} lineClamp={2}>
          {subject || "Your subject line"}
        </Text>
      </Stack>
      <div className={classes.canvas}>
        <div className={classes.mail} data-device={device}>
          {eyebrow && (
            <div className={classes.band}>
              <Text size="xs" fw={600} tt="uppercase" lts="0.08em" opacity={0.9}>
                {eyebrow}
              </Text>
              <Text fz="lg" fw={650} lh={1.3} mt={6}>
                {subject || "Your subject line"}
              </Text>
            </div>
          )}
          <div className={classes.content}>
            {paragraphs.length ? (
              paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
            ) : (
              <Text size="sm" c="dimmed">
                Your message appears here.
              </Text>
            )}
            {ctaLabel && <span className={classes.cta}>{ctaLabel}</span>}
          </div>
          <Text size="xs" c="dimmed" className={classes.footer}>
            Quantalog · You get this because you have an account.
          </Text>
        </div>
      </div>
    </Card>
  );
}
