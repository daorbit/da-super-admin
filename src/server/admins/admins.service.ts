import type { Types } from "mongoose";
import { SUPER_ADMIN_ROLE } from "@/config/system-roles";
import { hashPassword } from "@/server/auth/password";
import { connectToDatabase } from "@/server/db/connect";
import { Admin, type AdminStatus } from "@/server/db/models/Admin";
import { AdminSession } from "@/server/db/models/AdminSession";
import { Role } from "@/server/db/models/Role";
import { RoleAssignment } from "@/server/db/models/RoleAssignment";
import { ALL, normaliseScope, type ProductScope } from "@/server/rbac/access";
import { encryptSecret } from "@/server/security/crypto";

export type AdminRoleView = { assignmentId: string; roleId: string; roleName: string; products: ProductScope };

export type AdminListItem = {
  id: string;
  email: string;
  name: string;
  status: AdminStatus;
  lastLoginAt: Date | null;
  lastSeenAt: Date | null;
  createdAt: Date;
  roles: AdminRoleView[];
};

type AdminRow = {
  _id: Types.ObjectId;
  email: string;
  name: string;
  status: AdminStatus;
  lastLoginAt: Date | null;
  createdAt: Date;
};

export async function listAdmins(): Promise<AdminListItem[]> {
  await connectToDatabase();
  const admins = await Admin.find().sort({ createdAt: 1 }).limit(500).select("email name status lastLoginAt createdAt").lean<AdminRow[]>();
  const ids = admins.map((admin) => admin._id);

  const [assignments, roles, seen] = await Promise.all([
    RoleAssignment.find({ adminId: { $in: ids } }).select("adminId roleId products").lean(),
    Role.find().select("name").lean(),
    AdminSession.aggregate<{ _id: Types.ObjectId; lastSeenAt: Date }>([
      { $match: { adminId: { $in: ids } } },
      { $group: { _id: "$adminId", lastSeenAt: { $max: "$lastSeenAt" } } },
    ]),
  ]);

  const roleNames = new Map(roles.map((role) => [String(role._id), role.name]));
  const seenBy = new Map(seen.map((row) => [String(row._id), row.lastSeenAt]));

  return admins.map((admin) => ({
    id: String(admin._id),
    email: admin.email,
    name: admin.name,
    status: admin.status,
    lastLoginAt: admin.lastLoginAt ?? null,
    lastSeenAt: seenBy.get(String(admin._id)) ?? null,
    createdAt: admin.createdAt,
    roles: assignments
      .filter((row) => String(row.adminId) === String(admin._id))
      .map((row) => ({
        assignmentId: String(row._id),
        roleId: String(row.roleId),
        roleName: roleNames.get(String(row.roleId)) ?? "Unknown role",
        products: normaliseScope(row.products),
      })),
  }));
}

export async function getAdminSummary(id: string) {
  await connectToDatabase();
  return Admin.findById(id).select("email name status").lean();
}

export async function createAdmin(input: {
  email: string;
  name: string;
  password: string;
  totpSecret: string;
  invitedBy: string | null;
}) {
  await connectToDatabase();
  return Admin.create({
    email: input.email,
    name: input.name,
    passwordHash: await hashPassword(input.password),
    totpSecretEnc: encryptSecret(input.totpSecret),
    invitedBy: input.invitedBy,
  });
}

export async function setAdminStatus(id: string, status: AdminStatus) {
  await connectToDatabase();
  await Admin.updateOne({ _id: id }, { $set: { status } });
  if (status === "disabled") {
    await AdminSession.updateMany({ adminId: id, revokedAt: null }, { $set: { revokedAt: new Date() } });
  }
}

export async function grantRole(input: { adminId: string; roleId: string; products: ProductScope; grantedBy: string | null }) {
  await connectToDatabase();
  const products = input.products === ALL ? [ALL] : input.products;
  return RoleAssignment.findOneAndUpdate(
    { adminId: input.adminId, roleId: input.roleId },
    { $set: { products, grantedBy: input.grantedBy } },
    { upsert: true, returnDocument: "after" },
  ).lean();
}

export async function findAssignment(assignmentId: string) {
  await connectToDatabase();
  return RoleAssignment.findById(assignmentId).select("adminId roleId products").lean();
}

export async function removeAssignment(assignmentId: string) {
  await connectToDatabase();
  await RoleAssignment.deleteOne({ _id: assignmentId });
}

export async function superAdminRoleId(): Promise<string | null> {
  await connectToDatabase();
  const role = await Role.findOne({ key: SUPER_ADMIN_ROLE }).select("_id").lean();
  return role ? String(role._id) : null;
}

export async function activeSuperAdminIds(): Promise<string[]> {
  const roleId = await superAdminRoleId();
  if (!roleId) return [];
  const assignments = await RoleAssignment.find({ roleId, products: ALL }).select("adminId").lean();
  const active = await Admin.find({ _id: { $in: assignments.map((row) => row.adminId) }, status: "active" }).select("_id").lean();
  return active.map((admin) => String(admin._id));
}

export async function wouldRemoveLastSuperAdmin(adminId: string): Promise<boolean> {
  const ids = await activeSuperAdminIds();
  return ids.length <= 1 && ids.includes(adminId);
}
