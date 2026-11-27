"use server";

import type { PlatformPermission } from "@da-orbit/platform-connector";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { routes } from "@/config/site";
import {
  addonSchema,
  couponSchema,
  dbConnectionSchema,
  demoLimitSchema,
  emailSchema,
  idSchema,
  incidentSchema,
  incidentUpdateSchema,
  opsAlertsSchema,
  planPricesSchema,
  referralCodeSchema,
  referralDecisionSchema,
  referralSettingsSchema,
} from "@/features/quantalog/schemas";
import type { QlSendResult } from "@/features/quantalog/types";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { invalid } from "@/lib/validation";
import { actorOf, guarded } from "@/server/actions/guarded";
import type { AuditAction } from "@/server/audit/actions";
import { recordAudit } from "@/server/audit/record";
import type { ConnectorMethod } from "@/server/connectors/client";
import { QUANTALOG_KEY, quantalogAdmin } from "@/server/connectors/quantalog-admin";

type Mutation = {
  permission: PlatformPermission;
  stepUp?: boolean;
  audit: AuditAction;
  target: { kind: string; id: string; label?: string };
  after?: unknown;
  method: ConnectorMethod;
  path: string;
  body?: Record<string, unknown>;
  page: string;
  success: string | ((data: unknown) => string);
  data?: (data: unknown) => Record<string, string>;
};

async function mutate(spec: Mutation): Promise<ActionState> {
  return guarded({ permission: spec.permission, product: QUANTALOG_KEY, stepUp: spec.stepUp }, async ({ admin, context }) => {
    const result = await quantalogAdmin<unknown>(admin, { scope: spec.permission, method: spec.method, path: spec.path, body: spec.body, timeoutMs: 30_000 });
    await recordAudit({
      actor: actorOf(admin),
      action: spec.audit,
      product: QUANTALOG_KEY,
      target: spec.target,
      after: spec.after,
      outcome: result.ok ? "ok" : "failed",
      reason: result.ok ? undefined : result.message,
      context,
    });
    if (!result.ok) return fail(result.message);
    revalidatePath(spec.page);
    return ok(typeof spec.success === "function" ? spec.success(result.data) : spec.success, spec.data?.(result.data));
  });
}

function parse<S extends z.ZodType>(schema: S, formData: FormData): { ok: true; data: z.infer<S> } | { ok: false; state: ActionState } {
  const raw: Record<string, unknown> = Object.fromEntries(formData);
  if (formData.has("components"))
    raw.components = formData
      .getAll("components")
      .flatMap((value) => String(value).split(","))
      .map((value) => value.trim())
      .filter(Boolean);
  const parsed = schema.safeParse(raw);
  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, state: invalid(parsed.error) };
}

const page = routes.quantalog;

export async function savePlanPricesAction(_state: ActionState, formData: FormData) {
  const input = parse(planPricesSchema, formData);
  if (!input.ok) return input.state;
  const { slug, monthlyINR, monthlyUSD, yearlyINR, yearlyUSD } = input.data;
  const prices = { priceMonthly: { INR: monthlyINR, USD: monthlyUSD }, priceYearly: { INR: yearlyINR, USD: yearlyUSD } };
  return mutate({
    permission: "plans:edit",
    stepUp: true,
    audit: "quantalog.plan_prices_changed",
    target: { kind: "plan", id: slug, label: slug },
    after: prices,
    method: "PUT",
    path: `/billing/plans/${encodeURIComponent(slug)}`,
    body: prices,
    page: page.plans,
    success: "Prices saved. New checkouts use them straight away.",
  });
}

export async function syncCurrencyAction() {
  return mutate({
    permission: "plans:publish",
    stepUp: true,
    audit: "quantalog.prices_synced",
    target: { kind: "plans", id: "all", label: "All plans" },
    method: "POST",
    path: "/billing/plans/sync-currency",
    page: page.plans,
    success: "Plans re-priced from today's exchange rates.",
  });
}

export async function saveAddonAction(_state: ActionState, formData: FormData) {
  const input = parse(addonSchema, formData);
  if (!input.ok) return input.state;
  const { id, priceINR, priceUSD, ...rest } = input.data;
  const body = { ...rest, price: { INR: priceINR, USD: priceUSD } };
  return mutate({
    permission: "plans:edit",
    audit: "quantalog.addon_saved",
    target: { kind: "addon", id: id || rest.slug, label: rest.name },
    after: body,
    method: id ? "PUT" : "POST",
    path: id ? `/billing/addons/${encodeURIComponent(id)}` : "/billing/addons",
    body,
    page: page.addons,
    success: id ? "Add-on pack saved." : "Add-on pack created.",
  });
}

export async function deleteAddonAction(_state: ActionState, formData: FormData) {
  const input = parse(idSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "plans:edit",
    stepUp: true,
    audit: "quantalog.addon_deleted",
    target: { kind: "addon", id: input.data.id, label: String(formData.get("label") ?? "") },
    method: "DELETE",
    path: `/billing/addons/${encodeURIComponent(input.data.id)}`,
    page: page.addons,
    success: "Add-on pack deleted.",
  });
}

export async function saveCouponAction(_state: ActionState, formData: FormData) {
  const input = parse(couponSchema, formData);
  if (!input.ok) return input.state;
  const { id, expiresAt, ...rest } = input.data;
  const body = { ...rest, expiresAt: expiresAt || null };
  return mutate({
    permission: "promotions:edit",
    audit: "quantalog.coupon_saved",
    target: { kind: "coupon", id: id || rest.code, label: rest.code },
    after: body,
    method: id ? "PUT" : "POST",
    path: id ? `/billing/coupons/${encodeURIComponent(id)}` : "/billing/coupons",
    body,
    page: page.coupons,
    success: id ? "Coupon saved." : "Coupon created.",
  });
}

export async function deleteCouponAction(_state: ActionState, formData: FormData) {
  const input = parse(idSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "promotions:edit",
    stepUp: true,
    audit: "quantalog.coupon_deleted",
    target: { kind: "coupon", id: input.data.id, label: String(formData.get("label") ?? "") },
    method: "DELETE",
    path: `/billing/coupons/${encodeURIComponent(input.data.id)}`,
    page: page.coupons,
    success: "Coupon deleted.",
  });
}

export async function saveReferralSettingsAction(_state: ActionState, formData: FormData) {
  const input = parse(referralSettingsSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "promotions:edit",
    stepUp: true,
    audit: "quantalog.referral_settings_changed",
    target: { kind: "referrals", id: "settings", label: "Referral programme" },
    after: input.data,
    method: "PUT",
    path: "/referrals/settings",
    body: input.data,
    page: page.referrals,
    success: "Referral settings saved.",
  });
}

export async function decideReferralAction(_state: ActionState, formData: FormData) {
  const input = parse(referralDecisionSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "promotions:edit",
    stepUp: input.data.decision === "reward",
    audit: "quantalog.referral_decided",
    target: { kind: "referral", id: input.data.id, label: String(formData.get("label") ?? "") },
    after: { decision: input.data.decision },
    method: "POST",
    path: `/referrals/${encodeURIComponent(input.data.id)}/${input.data.decision}`,
    page: page.referrals,
    success: { reward: "Referral rewarded. The coupon was issued.", reject: "Referral rejected.", revoke: "Reward revoked." }[input.data.decision],
  });
}

export async function setReferralCodeAction(_state: ActionState, formData: FormData) {
  const input = parse(referralCodeSchema, formData);
  if (!input.ok) return input.state;
  const active = input.data.active === "true";
  return mutate({
    permission: "promotions:edit",
    audit: "quantalog.referral_code_changed",
    target: { kind: "user", id: input.data.userId, label: String(formData.get("label") ?? "") },
    after: { active },
    method: "PUT",
    path: `/referrals/codes/${encodeURIComponent(input.data.userId)}`,
    body: { active },
    page: page.referrals,
    success: active ? "Referral code turned on." : "Referral code turned off.",
  });
}

export async function setDemoLimitAction(_state: ActionState, formData: FormData) {
  const input = parse(demoLimitSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "config:edit",
    audit: "quantalog.demo_limit_changed",
    target: { kind: "setting", id: "demo-limit", label: "Demo limit" },
    after: input.data,
    method: "PUT",
    path: "/demo/limit",
    body: input.data,
    page: page.demo,
    success: "Demo limit saved.",
  });
}

export async function saveOpsAlertsAction(_state: ActionState, formData: FormData) {
  const input = parse(opsAlertsSchema, formData);
  if (!input.ok) return input.state;
  const { botToken, clearBotToken, ...rest } = input.data;
  const body: Record<string, unknown> = { ...rest, ...(botToken && { botToken }), ...(clearBotToken && { clearBotToken: true }) };
  return mutate({
    permission: "config:edit",
    stepUp: true,
    audit: "quantalog.alerts_changed",
    target: { kind: "setting", id: "ops-alerts", label: "System alerts" },
    after: { ...rest, botTokenChanged: Boolean(botToken), botTokenCleared: clearBotToken },
    method: "PUT",
    path: "/ops-alerts",
    body,
    page: page.alerts,
    success: "Alert settings saved.",
  });
}

export async function testOpsAlertAction() {
  return mutate({
    permission: "config:edit",
    audit: "quantalog.alert_tested",
    target: { kind: "setting", id: "ops-alerts", label: "System alerts" },
    method: "POST",
    path: "/ops-alerts/test",
    page: page.alerts,
    success: "Test alert sent. Check the Telegram chat.",
  });
}

export async function addDbConnectionAction(_state: ActionState, formData: FormData) {
  const input = parse(dbConnectionSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "config:edit",
    stepUp: true,
    audit: "quantalog.db_connection_added",
    target: { kind: "database", id: input.data.label, label: input.data.label },
    after: { label: input.data.label, dbName: input.data.dbName, limitMb: input.data.limitMb },
    method: "POST",
    path: "/db/connections",
    body: input.data,
    page: page.database,
    success: "Database added. Its connection string is stored encrypted in Quantalog.",
  });
}

export async function removeDbConnectionAction(_state: ActionState, formData: FormData) {
  const input = parse(idSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "config:edit",
    stepUp: true,
    audit: "quantalog.db_connection_removed",
    target: { kind: "database", id: input.data.id, label: String(formData.get("label") ?? "") },
    method: "DELETE",
    path: `/db/connections/${encodeURIComponent(input.data.id)}`,
    page: page.database,
    success: "Database removed.",
  });
}

function emailBody(data: z.infer<typeof emailSchema>) {
  const cta = data.ctaLabel && data.ctaHref ? { label: data.ctaLabel, href: data.ctaHref } : undefined;
  return { subject: data.subject, body: data.body, layout: data.layout, ...(cta && { cta }) };
}

export async function sendEmailAction(_state: ActionState, formData: FormData) {
  const input = parse(emailSchema, formData);
  if (!input.ok) return input.state;
  const emails = input.data.emails
    .split(/[\n,;]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
  if (input.data.audience === "emails" && emails.length === 0) return fail("Add at least one email address.", { emails: ["Add at least one email address."] });
  const audience = input.data.audience === "emails" ? { emails } : { segment: input.data.segment };
  return mutate({
    permission: "users:email",
    stepUp: true,
    audit: "quantalog.email_sent",
    target: { kind: "email", id: input.data.audience === "emails" ? "addresses" : input.data.segment, label: input.data.subject },
    after: { subject: input.data.subject, ...(input.data.audience === "emails" ? { recipients: emails.length } : { segment: input.data.segment }) },
    method: "POST",
    path: "/email/send",
    body: { ...emailBody(input.data), ...audience },
    page: page.email,
    success: (data) => {
      const result = data as QlSendResult;
      return `Sent to ${result.sent} ${result.sent === 1 ? "person" : "people"}${result.failed ? `, ${result.failed} failed` : ""}.`;
    },
  });
}

export async function testEmailAction(_state: ActionState, formData: FormData) {
  const input = parse(emailSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "users:email",
    audit: "quantalog.email_tested",
    target: { kind: "email", id: "test", label: input.data.subject },
    method: "POST",
    path: "/email/test",
    body: emailBody(input.data),
    page: page.email,
    success: (data) => `Test sent to ${(data as { email?: string }).email ?? "your inbox"}.`,
  });
}

export async function createIncidentAction(_state: ActionState, formData: FormData) {
  const input = parse(incidentSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "config:edit",
    audit: "quantalog.incident_created",
    target: { kind: "incident", id: "new", label: input.data.title },
    after: input.data,
    method: "POST",
    path: "/status/incidents",
    body: input.data,
    page: page.status,
    success: "Posted to the status page.",
  });
}

export async function postIncidentUpdateAction(_state: ActionState, formData: FormData) {
  const input = parse(incidentUpdateSchema, formData);
  if (!input.ok) return input.state;
  const { id, ...update } = input.data;
  return mutate({
    permission: "config:edit",
    audit: "quantalog.incident_updated",
    target: { kind: "incident", id, label: String(formData.get("label") ?? "") },
    after: update,
    method: "POST",
    path: `/status/incidents/${encodeURIComponent(id)}/updates`,
    body: update,
    page: page.status,
    success: "Update posted.",
  });
}

export async function deleteIncidentAction(_state: ActionState, formData: FormData) {
  const input = parse(idSchema, formData);
  if (!input.ok) return input.state;
  return mutate({
    permission: "config:edit",
    stepUp: true,
    audit: "quantalog.incident_deleted",
    target: { kind: "incident", id: input.data.id, label: String(formData.get("label") ?? "") },
    method: "DELETE",
    path: `/status/incidents/${encodeURIComponent(input.data.id)}`,
    page: page.status,
    success: "Incident deleted.",
  });
}
