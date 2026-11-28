"use client";

import { Button, SimpleGrid, Text } from "@mantine/core";
import { FlaskConical, Send } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import classes from "@/features/quantalog/components/email.module.css";

type EmailSendPanelProps = { goesTo: string; design: string; canSend: boolean; testing: boolean; onTest: () => void; onSend: () => void };

export function EmailSendPanel({ goesTo, design, canSend, testing, onTest, onSend }: EmailSendPanelProps) {
  return (
    <Card>
      <CardHeader title="Ready to send" />
      <CardBody>
        <dl className={classes.summary}>
          <Text component="dt" size="sm" c="dimmed">
            Goes to
          </Text>
          <Text component="dd" size="sm" fw={600}>
            {goesTo}
          </Text>
          <Text component="dt" size="sm" c="dimmed">
            Design
          </Text>
          <Text component="dd" size="sm">
            {design}
          </Text>
          <Text component="dt" size="sm" c="dimmed">
            When
          </Text>
          <Text component="dd" size="sm">
            Right away. This can&apos;t be undone.
          </Text>
        </dl>
        {canSend ? (
          <SimpleGrid cols={2} spacing="sm" mt="lg">
            <Button variant="default" leftSection={<FlaskConical size={15} />} loading={testing} onClick={onTest}>
              Send Test to Me
            </Button>
            <Button leftSection={<Send size={15} />} onClick={onSend}>
              Review and Send
            </Button>
          </SimpleGrid>
        ) : (
          <Text size="sm" c="dimmed" mt="lg">
            You can preview emails, but sending needs the Email users permission and email set up in Quantalog.
          </Text>
        )}
      </CardBody>
    </Card>
  );
}
