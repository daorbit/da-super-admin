"use server";

import { redirect } from "next/navigation";
import { routes } from "@/config/site";
import { authCopy } from "@/features/auth/copy";
import { acceptInviteSchema } from "@/features/auth/schemas";
import { fail, type ActionState } from "@/lib/action-state";
import { formValues, invalid } from "@/lib/validation";
import { createAdmin, grantRole } from "@/server/admins/admins.service";
import { claimInvite, findOpenInvite, releaseInvite } from "@/server/admins/invites";
import { recordAudit } from "@/server/audit/record";
import { setSessionCookie } from "@/server/auth/cookies";
import { openSession } from "@/server/auth/sessions";
import { verifyTotpCode } from "@/server/auth/totp";
import { isDuplicateKeyError } from "@/server/db/define-model";
import { requestContext } from "@/server/request-context";
import { lockedUntil, recordFailedAttempt } from "@/server/security/attempt-lock";
import { sha256 } from "@/server/security/crypto";

export async function acceptInvite(token: string, _state: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = acceptInviteSchema.safeParse(formValues(formData, "name", "password", "confirm", "code"));
  if (!parsed.success) return invalid(parsed.error);

  const lockKey = `invite:${sha256(token).slice(0, 24)}`;
  if (await lockedUntil(lockKey)) return fail(authCopy.locked);

  const invite = await findOpenInvite(token);
  if (!invite) return fail(authCopy.inviteInvalid);

  if (!(await verifyTotpCode(parsed.data.code, invite.totpSecret))) {
    await recordFailedAttempt(lockKey);
    return fail(authCopy.invalidCode, { code: [authCopy.invalidCode] });
  }

  if (!(await claimInvite(invite.id))) return fail(authCopy.inviteInvalid);

  let adminId: string;
  try {
    const admin = await createAdmin({
      email: invite.email,
      name: parsed.data.name,
      password: parsed.data.password,
      totpSecret: invite.totpSecret,
      invitedBy: invite.invitedBy,
    });
    adminId = String(admin._id);
    await grantRole({ adminId, roleId: invite.roleId, products: invite.products, grantedBy: invite.invitedBy });
  } catch (error) {
    await releaseInvite(invite.id);
    if (isDuplicateKeyError(error)) return fail(authCopy.inviteTaken);
    throw error;
  }

  const context = await requestContext();
  const session = await openSession(adminId, { ip: context.ip, userAgent: context.userAgent });
  await Promise.all([
    setSessionCookie(adminId, session.jti, session.expiresAt),
    recordAudit({
      actor: { type: "admin", id: adminId, email: invite.email },
      action: "admin.invite_accepted",
      target: { kind: "admin", id: adminId, label: invite.email },
      after: { roleId: invite.roleId, products: invite.products },
      context,
    }),
  ]);
  redirect(routes.home);
}
