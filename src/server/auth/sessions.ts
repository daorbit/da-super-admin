import { randomUUID } from "node:crypto";
import { SESSION_IDLE_MINUTES, SESSION_MAX_HOURS, STEP_UP_MINUTES } from "@/config/site";
import { connectToDatabase } from "@/server/db/connect";
import { AdminSession } from "@/server/db/models/AdminSession";

const MINUTE = 60_000;
const TOUCH_AFTER_MS = MINUTE;

export type SessionInfo = { ip: string; userAgent: string };

export async function openSession(adminId: string, info: SessionInfo) {
  await connectToDatabase();
  const jti = randomUUID();
  const now = Date.now();
  const expiresAt = new Date(now + SESSION_MAX_HOURS * 60 * MINUTE);
  await AdminSession.create({ adminId, jti, ...info, lastSeenAt: new Date(now), stepUpAt: new Date(now), expiresAt });
  return { jti, expiresAt };
}

export async function findLiveSession(jti: string) {
  await connectToDatabase();
  const now = Date.now();
  const session = await AdminSession.findOne({
    jti,
    revokedAt: null,
    expiresAt: { $gt: new Date(now) },
    lastSeenAt: { $gt: new Date(now - SESSION_IDLE_MINUTES * MINUTE) },
  })
    .select("adminId jti lastSeenAt stepUpAt expiresAt")
    .lean();
  if (session && now - session.lastSeenAt.getTime() > TOUCH_AFTER_MS) {
    void AdminSession.updateOne({ _id: session._id }, { $set: { lastSeenAt: new Date(now) } }).catch(() => undefined);
  }
  return session;
}

export function hasFreshStepUp(stepUpAt: Date | null | undefined) {
  return Boolean(stepUpAt && Date.now() - stepUpAt.getTime() < STEP_UP_MINUTES * MINUTE);
}

export async function markStepUp(jti: string) {
  await connectToDatabase();
  await AdminSession.updateOne({ jti, revokedAt: null }, { $set: { stepUpAt: new Date() } });
}

export async function revokeSession(jti: string) {
  await connectToDatabase();
  await AdminSession.updateOne({ jti, revokedAt: null }, { $set: { revokedAt: new Date() } });
}

export async function revokeAdminSession(adminId: string, sessionId: string) {
  await connectToDatabase();
  const result = await AdminSession.updateOne({ _id: sessionId, adminId, revokedAt: null }, { $set: { revokedAt: new Date() } });
  return result.modifiedCount > 0;
}

export async function revokeAllSessions(adminId: string, exceptJti?: string) {
  await connectToDatabase();
  await AdminSession.updateMany(
    { adminId, revokedAt: null, ...(exceptJti && { jti: { $ne: exceptJti } }) },
    { $set: { revokedAt: new Date() } },
  );
}

export async function listLiveSessions(adminId: string) {
  await connectToDatabase();
  const now = Date.now();
  return AdminSession.find({
    adminId,
    revokedAt: null,
    expiresAt: { $gt: new Date(now) },
    lastSeenAt: { $gt: new Date(now - SESSION_IDLE_MINUTES * MINUTE) },
  })
    .sort({ lastSeenAt: -1 })
    .limit(50)
    .select("jti ip userAgent lastSeenAt createdAt")
    .lean();
}
