import "server-only";
import type { PlatformPermission } from "@da-orbit/platform-connector";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { routes } from "@/config/site";
import { readSessionCookie } from "@/server/auth/cookies";
import { findLiveSession } from "@/server/auth/sessions";
import { connectToDatabase } from "@/server/db/connect";
import { Admin } from "@/server/db/models/Admin";
import { can, type Access } from "@/server/rbac/access";
import { loadAccess } from "@/server/rbac/load-access";

export type CurrentAdmin = {
  id: string;
  email: string;
  name: string;
  jti: string;
  stepUpAt: Date | null;
  access: Access;
};

export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const claims = await readSessionCookie();
  if (!claims) return null;

  const session = await findLiveSession(claims.jti);
  if (!session || String(session.adminId) !== claims.adminId) return null;

  await connectToDatabase();
  const [admin, access] = await Promise.all([
    Admin.findOne({ _id: claims.adminId, status: "active" }).select("email name").lean(),
    loadAccess(claims.adminId),
  ]);
  if (!admin) return null;

  return {
    id: String(admin._id),
    email: admin.email,
    name: admin.name,
    jti: session.jti,
    stepUpAt: session.stepUpAt ?? null,
    access,
  };
});

export async function requireCurrentAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect((await readSessionCookie()) ? routes.sessionEnded : routes.signIn);
  return admin;
}

export async function requirePermission(permission: PlatformPermission, product?: string): Promise<CurrentAdmin> {
  const admin = await requireCurrentAdmin();
  if (!can(admin.access, permission, product)) notFound();
  return admin;
}
