"use client";

import { Checkbox, PasswordInput, Switch, TextInput } from "@mantine/core";
import type { QlOpsAlerts } from "@/features/quantalog/types";

export function OpsAlertFields({ settings, disabled }: { settings: QlOpsAlerts; disabled: boolean }) {
  return (
    <>
      <Switch name="enabled" label="Send system alerts" description="Failed jobs, outages and other problems in Quantalog." defaultChecked={settings.enabled} disabled={disabled} />
      <TextInput name="chatId" label="Telegram chat ID" defaultValue={settings.chatId} disabled={disabled} maw={320} />
      <PasswordInput
        name="botToken"
        label="Bot token"
        description={
          settings.botTokenMask
            ? `A token ending ${settings.botTokenMask} is saved. Leave this empty to keep it.`
            : settings.usesPlatformBot
              ? "Using Quantalog's own bot. Add a token to use a different one."
              : "No token saved yet."
        }
        autoComplete="off"
        disabled={disabled}
      />
      {settings.botTokenMask && <Checkbox name="clearBotToken" label="Remove the saved token" disabled={disabled} />}
    </>
  );
}
