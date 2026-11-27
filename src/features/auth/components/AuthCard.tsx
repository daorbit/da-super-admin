import { Box, Group, Stack, Text, ThemeIcon, Title } from "@mantine/core";
import { History, KeyRound, ShieldCheck, type LucideIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/layout/BrandMark";
import { site } from "@/config/site";
import classes from "@/features/auth/components/auth.module.css";
import { AUTH_FEATURES, authCopy } from "@/features/auth/copy";

const FEATURE_ICONS: Record<(typeof AUTH_FEATURES)[number]["key"], LucideIcon> = {
  "two-step": ShieldCheck,
  audit: History,
  scope: KeyRound,
};

type AuthCardProps = {
  title: string;
  description?: ReactNode;
  icon?: LucideIcon;
  step?: string;
  children?: ReactNode;
};

export function AuthCard({ title, description, icon: Icon, step, children }: AuthCardProps) {
  return (
    <Box component="main" className={classes.page}>
      <Box component="aside" className={classes.aside} aria-label="About this console">
        <BrandMark />
        <Stack gap="xl" maw={440} className={classes.asideBody}>
          <Stack gap="sm">
            <Text fz={30} fw={600} lh={1.2} className={classes.heroTitle}>
              {authCopy.heroTitle}
            </Text>
            <Text c="dimmed">{authCopy.heroText}</Text>
          </Stack>
          <Stack gap="lg">
            {AUTH_FEATURES.map((feature) => {
              const FeatureIcon = FEATURE_ICONS[feature.key];
              return (
                <Group key={feature.key} gap="md" wrap="nowrap" align="flex-start">
                  <ThemeIcon variant="light" size={36} radius="md">
                    <FeatureIcon size={18} />
                  </ThemeIcon>
                  <div>
                    <Text size="sm" fw={600}>
                      {feature.title}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {feature.text}
                    </Text>
                  </div>
                </Group>
              );
            })}
          </Stack>
        </Stack>
        <Text size="xs" c="dimmed" className={classes.asideBody}>
          {authCopy.restricted}
        </Text>
        <Image src={site.logo} alt="" width={440} height={440} className={classes.watermark} aria-hidden />
      </Box>

      <Box className={classes.formSide}>
        <Stack className={classes.panel} gap="xl">
          <Box hiddenFrom="md">
            <BrandMark />
          </Box>
          <Stack gap={10}>
            {Icon && (
              <ThemeIcon variant="light" size={48} radius="md">
                <Icon size={24} />
              </ThemeIcon>
            )}
            {step && (
              <Text size="xs" fw={600} c="brand" tt="uppercase" lts="0.06em">
                {step}
              </Text>
            )}
            <Title order={1} fz={26}>
              {title}
            </Title>
            {description && (
              <Text size="sm" c="dimmed">
                {description}
              </Text>
            )}
          </Stack>
          {children}
          <Text size="xs" c="dimmed" className={classes.help}>
            {authCopy.help}
          </Text>
        </Stack>
      </Box>
    </Box>
  );
}
