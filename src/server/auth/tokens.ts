import { jwtVerify, SignJWT } from "jose";
import { env } from "@/server/env";

export const SESSION_COOKIE = "sa_session";
export const PENDING_COOKIE = "sa_pending";

type Purpose = "session" | "pending_2fa";

export type SessionClaims = { adminId: string; jti: string; expiresAt: number };
export type PendingClaims = { adminId: string; next: string; expiresAt: number };

function key() {
  return new TextEncoder().encode(env.sessionSecret);
}

function sign(purpose: Purpose, subject: string, expiresAt: number, extra: Record<string, unknown>) {
  return new SignJWT({ purpose, ...extra })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(subject)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt / 1000))
    .sign(key());
}

async function verify(token: string | undefined, purpose: Purpose) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.purpose !== purpose || typeof payload.sub !== "string" || typeof payload.exp !== "number") return null;
    return payload;
  } catch {
    return null;
  }
}

export function signSessionToken({ adminId, jti, expiresAt }: SessionClaims) {
  return sign("session", adminId, expiresAt, { jti });
}

export async function verifySessionToken(token: string | undefined): Promise<SessionClaims | null> {
  const payload = await verify(token, "session");
  if (!payload || typeof payload.jti !== "string") return null;
  return { adminId: payload.sub as string, jti: payload.jti, expiresAt: (payload.exp as number) * 1000 };
}

export function signPendingToken({ adminId, next, expiresAt }: PendingClaims) {
  return sign("pending_2fa", adminId, expiresAt, { next });
}

export async function verifyPendingToken(token: string | undefined): Promise<PendingClaims | null> {
  const payload = await verify(token, "pending_2fa");
  if (!payload) return null;
  return {
    adminId: payload.sub as string,
    next: typeof payload.next === "string" ? payload.next : "/",
    expiresAt: (payload.exp as number) * 1000,
  };
}
