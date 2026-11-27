"use server";

import { redirect } from "next/navigation";
import { PENDING_LOGIN_MINUTES, routes } from "@/config/site";
import { authCopy } from "@/features/auth/copy";
import { codeSchema, signInSchema } from "@/features/auth/schemas";
import { fail, type ActionState } from "@/lib/action-state";
import { safeNextPath } from "@/lib/next-path";
import { formValues, invalid } from "@/lib/validation";
import { recordAudit } from "@/server/audit/record";
import { clearPendingCookie, clearSessionCookie, readPendingCookie, readSessionCookie, setPendingCookie, setSessionCookie } from "@/server/auth/cookies";
import { verifyPasswordSafely } from "@/server/auth/password";
import { openSession, revokeSession } from "@/server/auth/sessions";
import { checkAdminTotp } from "@/server/auth/verify-totp";
import { connectToDatabase } from "@/server/db/connect";
import { Admin } from "@/server/db/models/Admin";
import { requestContext } from "@/server/request-context";
import { clearAttempts, lockedUntil, recordFailedAttempt } from "@/server/security/attempt-lock";
import { hashIp } from "@/server/security/crypto";

const emailKey = (email: string) => `login:email:${email}`;
const ipKey = (ip: string) => `login:ip:${hashIp(ip)}`;

export async function signIn(_state: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse(formValues(formData, "email", "password", "next"));
  if (!parsed.success) return invalid(parsed.error);

  const { email, password, next } = parsed.data;
  const context = await requestContext();
  const keys = [emailKey(email), ipKey(context.ip)];
  const locks = await Promise.all(keys.map(lockedUntil));
  if (locks.some(Boolean)) return fail(authCopy.locked);

  await connectToDatabase();
  const admin = await Admin.findOne({ email }).select("+passwordHash status").lean();
  const valid = await verifyPasswordSafely(password, admin?.passwordHash);

  if (!valid || admin?.status !== "active") {
    await Promise.all([
      ...keys.map(recordFailedAttempt),
      recordAudit({ actor: { type: "admin", id: admin ? String(admin._id) : "", email }, action: "admin.login_failed", outcome: "failed", reason: "password", context }),
    ]);
    return fail(authCopy.invalidLogin);
  }

  await setPendingCookie(String(admin._id), safeNextPath(next) ?? routes.home, new Date(Date.now() + PENDING_LOGIN_MINUTES * 60_000));
  redirect(routes.verify);
}

export async function verifySignInCode(_state: ActionState, formData: FormData): Promise<ActionState> {
  const pending = await readPendingCookie();
  if (!pending) return fail(authCopy.pendingExpired);

  const parsed = codeSchema.safeParse(formValues(formData, "code"));
  if (!parsed.success) return invalid(parsed.error);

  const context = await requestContext();
  const result = await checkAdminTotp(pending.adminId, parsed.data.code);
  if (result !== "ok") {
    await recordAudit({ actor: { type: "admin", id: pending.adminId }, action: "admin.login_failed", outcome: "failed", reason: "totp", context });
    return fail(result === "locked" ? authCopy.locked : authCopy.invalidCode);
  }

  const admin = await Admin.findOneAndUpdate({ _id: pending.adminId, status: "active" }, { $set: { lastLoginAt: new Date() } }, { returnDocument: "after" })
    .select("email")
    .lean();
  if (!admin) return fail(authCopy.pendingExpired);

  const session = await openSession(pending.adminId, { ip: context.ip, userAgent: context.userAgent });
  await Promise.all([
    setSessionCookie(pending.adminId, session.jti, session.expiresAt),
    clearPendingCookie(),
    clearAttempts(emailKey(admin.email), ipKey(context.ip)),
    recordAudit({ actor: { type: "admin", id: pending.adminId, email: admin.email }, action: "admin.login", context }),
  ]);
  redirect(pending.next);
}

export async function signOut() {
  const claims = await readSessionCookie();
  if (claims) {
    await revokeSession(claims.jti);
    await recordAudit({ actor: { type: "admin", id: claims.adminId }, action: "admin.logout", context: await requestContext() });
  }
  await clearSessionCookie();
  redirect(routes.signIn);
}
