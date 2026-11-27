import "server-only";
import { cookies } from "next/headers";
import { env } from "@/server/env";
import {
  PENDING_COOKIE,
  SESSION_COOKIE,
  signPendingToken,
  signSessionToken,
  verifyPendingToken,
  verifySessionToken,
} from "@/server/auth/tokens";

function options(expiresAt: Date) {
  return { httpOnly: true, secure: env.isProduction, sameSite: "strict" as const, path: "/", expires: expiresAt };
}

export async function setSessionCookie(adminId: string, jti: string, expiresAt: Date) {
  const token = await signSessionToken({ adminId, jti, expiresAt: expiresAt.getTime() });
  (await cookies()).set(SESSION_COOKIE, token, options(expiresAt));
}

export async function readSessionCookie() {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function setPendingCookie(adminId: string, next: string, expiresAt: Date) {
  const token = await signPendingToken({ adminId, next, expiresAt: expiresAt.getTime() });
  (await cookies()).set(PENDING_COOKIE, token, options(expiresAt));
}

export async function readPendingCookie() {
  return verifyPendingToken((await cookies()).get(PENDING_COOKIE)?.value);
}

export async function clearPendingCookie() {
  (await cookies()).delete(PENDING_COOKIE);
}
