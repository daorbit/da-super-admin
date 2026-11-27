"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/site";
import { authCopy } from "@/features/auth/copy";
import { changePasswordSchema, codeSchema } from "@/features/auth/schemas";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { formValues, invalid, objectIdField } from "@/lib/validation";
import { actorOf, guarded } from "@/server/actions/guarded";
import { recordAudit } from "@/server/audit/record";
import { hashPassword, verifyPasswordSafely } from "@/server/auth/password";
import { markStepUp, revokeAdminSession, revokeAllSessions } from "@/server/auth/sessions";
import { checkAdminTotp } from "@/server/auth/verify-totp";
import { connectToDatabase } from "@/server/db/connect";
import { Admin } from "@/server/db/models/Admin";

export async function confirmIdentity(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded({}, async ({ admin, context }) => {
    const parsed = codeSchema.safeParse(formValues(formData, "code"));
    if (!parsed.success) return invalid(parsed.error);

    const result = await checkAdminTotp(admin.id, parsed.data.code);
    if (result !== "ok") {
      await recordAudit({ actor: actorOf(admin), action: "admin.step_up_failed", outcome: "failed", context });
      return fail(result === "locked" ? authCopy.locked : authCopy.invalidCode, { code: [authCopy.invalidCode] });
    }

    await Promise.all([markStepUp(admin.jti), recordAudit({ actor: actorOf(admin), action: "admin.step_up", context })]);
    return ok(authCopy.stepUpDone);
  });
}

export async function changePassword(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded({}, async ({ admin, context }) => {
    const parsed = changePasswordSchema.safeParse(formValues(formData, "current", "password", "confirm"));
    if (!parsed.success) return invalid(parsed.error);

    await connectToDatabase();
    const row = await Admin.findById(admin.id).select("+passwordHash").lean();
    if (!(await verifyPasswordSafely(parsed.data.current, row?.passwordHash))) {
      return fail(authCopy.wrongPassword, { current: [authCopy.wrongPassword] });
    }

    await Admin.updateOne({ _id: admin.id }, { $set: { passwordHash: await hashPassword(parsed.data.password) } });
    await Promise.all([
      revokeAllSessions(admin.id, admin.jti),
      recordAudit({ actor: actorOf(admin), action: "admin.password_changed", context }),
    ]);
    revalidatePath(routes.settings);
    return ok(authCopy.passwordChanged);
  });
}

export async function signOutDevice(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded({}, async ({ admin, context }) => {
    const sessionId = objectIdField.safeParse(formData.get("sessionId"));
    if (!sessionId.success) return fail(authCopy.sessionRevoked);

    if (await revokeAdminSession(admin.id, sessionId.data)) {
      await recordAudit({ actor: actorOf(admin), action: "admin.session_revoked", target: { kind: "session", id: sessionId.data }, context });
    }
    revalidatePath(routes.settings);
    return ok(authCopy.sessionRevoked);
  });
}
