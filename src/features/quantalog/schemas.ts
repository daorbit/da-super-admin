import { z } from "zod";
import { ADDON_TYPES, INCIDENT_IMPACTS, INCIDENT_STATUSES, REFERRAL_STATUSES } from "@/features/quantalog/types";

const money = z.preprocess(
  (value) => (typeof value === "string" ? value.replace(/[^\d.]/g, "") : value),
  z.coerce.number({ error: "Enter an amount." }).min(0, "Use 0 or more.").max(10_000_000),
);
const checkbox = z.preprocess((value) => value === "on" || value === "true", z.boolean());
const id = z.string().trim().min(1).max(64);

export const planPricesSchema = z.object({
  slug: z.string().trim().min(1).max(40),
  monthlyINR: money,
  monthlyUSD: money,
  yearlyINR: money,
  yearlyUSD: money,
});

export const addonSchema = z.object({
  id: z.string().trim().max(64).default(""),
  name: z.string().trim().min(2, "Give it a name.").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{2,40}$/, "Use 2 to 40 lowercase letters, numbers or dashes."),
  type: z.enum(ADDON_TYPES, "Choose what the pack adds."),
  quantity: z.coerce.number().int().min(1).max(1_000_000),
  priceINR: money,
  priceUSD: money,
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  active: checkbox,
});

export const couponSchema = z.object({
  id: z.string().trim().max(64).default(""),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,32}$/, "Use 3 to 32 letters, numbers, dashes or underscores."),
  percentOff: z.coerce.number().int().min(1, "At least 1%.").max(100, "At most 100%."),
  expiresAt: z.string().trim().max(40).default(""),
  active: checkbox,
});

export const idSchema = z.object({ id });

export const referralSettingsSchema = z.object({
  enabled: checkbox,
  qualifyOn: z.enum(["signup", "first_payment"]),
  rewardPercentOff: z.coerce.number().int().min(1).max(100),
  rewardValidDays: z.coerce.number().int().min(1).max(3650),
  maxRewardsPerUser: z.coerce.number().int().min(0).max(1000),
});

export const referralDecisionSchema = z.object({ id, decision: z.enum(["reward", "reject", "revoke"]) });

export const referralCodeSchema = z.object({ userId: id, active: z.enum(["true", "false"]) });

export const referralFilterValues = ["", ...REFERRAL_STATUSES] as const;

export const demoLimitSchema = z.object({ limit: z.coerce.number().int().min(1, "At least 1.").max(10_000) });

export const opsAlertsSchema = z.object({
  enabled: checkbox,
  chatId: z.string().trim().max(64).default(""),
  botToken: z.string().trim().max(200).default(""),
  clearBotToken: checkbox,
});

export const dbConnectionSchema = z.object({
  label: z.string().trim().min(2, "Give it a name.").max(60),
  uri: z
    .string()
    .trim()
    .regex(/^mongodb(\+srv)?:\/\//i, "Use a mongodb:// or mongodb+srv:// connection string."),
  dbName: z.string().trim().max(63).default(""),
  limitMb: z.coerce.number().int().min(1).max(1_048_576).default(512),
});

export const emailSchema = z.object({
  subject: z.string().trim().min(1, "Add a subject.").max(200),
  body: z.string().trim().min(1, "Write the message.").max(20_000),
  layout: z.string().trim().max(20).default("plain"),
  ctaLabel: z.string().trim().max(40).default(""),
  ctaHref: z.string().trim().max(500).default(""),
  audience: z.enum(["segment", "emails"]).default("segment"),
  segment: z.string().trim().max(40).default("all"),
  emails: z.string().max(20_000).default(""),
});

export const incidentSchema = z.object({
  title: z.string().trim().min(3, "Use at least 3 characters.").max(160),
  impact: z.enum(INCIDENT_IMPACTS),
  status: z.enum(INCIDENT_STATUSES),
  body: z.string().trim().min(3, "Write what's happening.").max(5000),
  components: z.array(z.string().trim().max(40)).default([]),
  notify: checkbox,
});

export const incidentUpdateSchema = z.object({
  id,
  status: z.enum(INCIDENT_STATUSES),
  body: z.string().trim().min(3, "Write the update.").max(5000),
  notify: checkbox,
});
