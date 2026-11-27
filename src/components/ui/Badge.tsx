import { Box, Badge as MantineBadge } from "@mantine/core";
import type { ReactNode } from "react";
import classes from "@/components/ui/ui.module.css";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

export const TONE_COLORS: Record<BadgeTone, string> = {
  neutral: "gray",
  accent: "brand",
  success: "teal",
  warning: "orange",
  danger: "red",
};

export function StatusDot({ tone }: { tone: BadgeTone }) {
  return <Box component="span" aria-hidden className={classes.dot} bg={`${TONE_COLORS[tone]}.6`} />;
}

export function Badge({ tone = "neutral", dot = false, children }: { tone?: BadgeTone; dot?: boolean; children: ReactNode }) {
  return (
    <MantineBadge color={TONE_COLORS[tone]} leftSection={dot ? <StatusDot tone={tone} /> : undefined}>
      {children}
    </MantineBadge>
  );
}
