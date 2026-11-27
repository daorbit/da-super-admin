import { isReusedCode, verifyTotpCode } from "@/server/auth/totp";
import { connectToDatabase } from "@/server/db/connect";
import { Admin } from "@/server/db/models/Admin";
import { lockedUntil, recordFailedAttempt, clearAttempts } from "@/server/security/attempt-lock";
import { decryptSecret } from "@/server/security/crypto";

export type TotpCheck = "ok" | "invalid" | "locked";

export function totpLockKey(adminId: string) {
  return `totp:${adminId}`;
}

export async function checkAdminTotp(adminId: string, code: string): Promise<TotpCheck> {
  const key = totpLockKey(adminId);
  if (await lockedUntil(key)) return "locked";

  await connectToDatabase();
  const admin = await Admin.findOne({ _id: adminId, status: "active" })
    .select("+totpSecretEnc +lastTotpCode +lastTotpAt")
    .lean();
  const secret = admin ? decryptSecret(admin.totpSecretEnc) : null;
  const valid =
    Boolean(secret) &&
    !isReusedCode(code, admin?.lastTotpCode, admin?.lastTotpAt) &&
    (await verifyTotpCode(code, secret as string));

  if (!valid) {
    return (await recordFailedAttempt(key)) ? "locked" : "invalid";
  }

  await Promise.all([
    Admin.updateOne({ _id: adminId }, { $set: { lastTotpCode: code, lastTotpAt: new Date() } }),
    clearAttempts(key),
  ]);
  return "ok";
}
