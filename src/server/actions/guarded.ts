import "server-only";
import type { PlatformPermission } from "@da-orbit/platform-connector";
import { unstable_rethrow } from "next/navigation";
import { STEP_UP_REQUIRED } from "@/config/site";
import { fail, stepUpRequired, type ActionState } from "@/lib/action-state";
import { recordAudit } from "@/server/audit/record";
import { getCurrentAdmin, type CurrentAdmin } from "@/server/auth/current-admin";
import { hasFreshStepUp } from "@/server/auth/sessions";
import { can } from "@/server/rbac/access";
import { requestContext, type RequestContext } from "@/server/request-context";

export const SESSION_ENDED = "Your session has ended. Sign in again.";
export const NOT_ALLOWED = "You don't have permission to do that.";
export const UNAVAILABLE = "That didn't work. Try again in a moment.";

export type GuardContext = { admin: CurrentAdmin; context: RequestContext };

type GuardOptions = {
  permission?: PlatformPermission;
  product?: string;
  stepUp?: boolean;
};

export function actorOf(admin: CurrentAdmin) {
  return { type: "admin" as const, id: admin.id, email: admin.email };
}

export async function guarded(options: GuardOptions, task: (ctx: GuardContext) => Promise<ActionState>): Promise<ActionState> {
  const admin = await getCurrentAdmin();
  if (!admin) return fail(SESSION_ENDED);
  const context = await requestContext();

  if (options.permission && !can(admin.access, options.permission, options.product)) {
    await recordAudit({
      actor: actorOf(admin),
      action: "access.denied",
      product: options.product,
      reason: options.permission,
      outcome: "denied",
      context,
    }).catch((error) => console.error("audit write failed", error));
    return fail(NOT_ALLOWED);
  }

  if (STEP_UP_REQUIRED && options.stepUp && !hasFreshStepUp(admin.stepUpAt)) return stepUpRequired();

  try {
    return await task({ admin, context });
  } catch (error) {
    unstable_rethrow(error);
    console.error("action failed", error);
    return fail(UNAVAILABLE);
  }
}
