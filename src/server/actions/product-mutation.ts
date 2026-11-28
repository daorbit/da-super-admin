import "server-only";
import type { PlatformPermission } from "@da-orbit/platform-connector";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { invalid } from "@/lib/validation";
import { actorOf, guarded } from "@/server/actions/guarded";
import type { AuditAction } from "@/server/audit/actions";
import { recordAudit } from "@/server/audit/record";
import type { ConnectorMethod } from "@/server/connectors/client";
import { productAdmin } from "@/server/connectors/product-admin";

export type ProductMutation = {
  productKey: string;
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
};

export async function runProductMutation(spec: ProductMutation): Promise<ActionState> {
  return guarded({ permission: spec.permission, product: spec.productKey, stepUp: spec.stepUp }, async ({ admin, context }) => {
    const result = await productAdmin<unknown>(spec.productKey, admin, { scope: spec.permission, method: spec.method, path: spec.path, body: spec.body, timeoutMs: 30_000 });
    await recordAudit({
      actor: actorOf(admin),
      action: spec.audit,
      product: spec.productKey,
      target: spec.target,
      after: spec.after,
      outcome: result.ok ? "ok" : "failed",
      reason: result.ok ? undefined : result.message,
      context,
    });
    if (!result.ok) return fail(result.message);
    revalidatePath(spec.page, "layout");
    return ok(typeof spec.success === "function" ? spec.success(result.data) : spec.success);
  });
}

export function parseForm<S extends z.ZodType>(schema: S, formData: FormData, lists: string[] = []): { ok: true; data: z.infer<S> } | { ok: false; state: ActionState } {
  const raw: Record<string, unknown> = Object.fromEntries(formData);
  for (const name of lists) {
    if (!formData.has(name)) continue;
    raw[name] = formData
      .getAll(name)
      .flatMap((value) => String(value).split(","))
      .map((value) => value.trim())
      .filter(Boolean);
  }
  const parsed = schema.safeParse(raw);
  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, state: invalid(parsed.error) };
}
