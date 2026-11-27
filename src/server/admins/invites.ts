import { INVITE_VALID_HOURS, routes } from "@/config/site";
import { generateTotpSecret } from "@/server/auth/totp";
import { connectToDatabase } from "@/server/db/connect";
import { AdminInvite } from "@/server/db/models/AdminInvite";
import { env } from "@/server/env";
import { normaliseScope, ALL, type ProductScope } from "@/server/rbac/access";
import { decryptSecret, encryptSecret, randomToken, sha256 } from "@/server/security/crypto";

export type CreateInviteInput = {
  email: string;
  roleId: string;
  products: ProductScope;
  invitedBy: string | null;
};

export async function createInvite(input: CreateInviteInput) {
  await connectToDatabase();
  const token = randomToken();
  await AdminInvite.updateMany(
    { email: input.email, acceptedAt: null, revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  const invite = await AdminInvite.create({
    email: input.email,
    tokenHash: sha256(token),
    roleId: input.roleId,
    products: input.products === ALL ? [ALL] : input.products,
    invitedBy: input.invitedBy,
    totpSecretEnc: encryptSecret(generateTotpSecret()),
    expiresAt: new Date(Date.now() + INVITE_VALID_HOURS * 60 * 60 * 1000),
  });
  return { invite, url: `${env.appUrl}${routes.invite(token)}` };
}

export type OpenInvite = {
  id: string;
  email: string;
  roleId: string;
  products: ProductScope;
  invitedBy: string | null;
  totpSecret: string;
  expiresAt: Date;
};

export async function findOpenInvite(token: string): Promise<OpenInvite | null> {
  if (!token || token.length > 100) return null;
  await connectToDatabase();
  const invite = await AdminInvite.findOne({
    tokenHash: sha256(token),
    acceptedAt: null,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .select("+totpSecretEnc email roleId products invitedBy expiresAt")
    .lean();
  if (!invite) return null;
  const totpSecret = decryptSecret(invite.totpSecretEnc ?? "");
  if (!totpSecret) return null;
  return {
    id: String(invite._id),
    email: invite.email,
    roleId: String(invite.roleId),
    products: normaliseScope(invite.products),
    invitedBy: invite.invitedBy ? String(invite.invitedBy) : null,
    totpSecret,
    expiresAt: invite.expiresAt,
  };
}

export async function claimInvite(id: string): Promise<boolean> {
  await connectToDatabase();
  const result = await AdminInvite.updateOne(
    { _id: id, acceptedAt: null, revokedAt: null, expiresAt: { $gt: new Date() } },
    { $set: { acceptedAt: new Date() } },
  );
  return result.modifiedCount === 1;
}

export async function releaseInvite(id: string) {
  await connectToDatabase();
  await AdminInvite.updateOne({ _id: id }, { $set: { acceptedAt: null } });
}

export async function revokeInvite(id: string) {
  await connectToDatabase();
  const invite = await AdminInvite.findOneAndUpdate(
    { _id: id, acceptedAt: null, revokedAt: null },
    { $set: { revokedAt: new Date() } },
    { returnDocument: "after" },
  ).lean();
  return invite ? { email: invite.email } : null;
}

export async function listOpenInvites() {
  await connectToDatabase();
  return AdminInvite.find({ acceptedAt: null, revokedAt: null, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .limit(100)
    .select("email roleId products expiresAt createdAt")
    .lean();
}
