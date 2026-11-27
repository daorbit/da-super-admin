import { isPlatformPermission } from "@da-orbit/platform-connector";
import type { Types } from "mongoose";
import { connectToDatabase } from "@/server/db/connect";
import { Role } from "@/server/db/models/Role";
import { RoleAssignment } from "@/server/db/models/RoleAssignment";
import { normaliseScope, type Access } from "@/server/rbac/access";

type RoleRow = { _id: Types.ObjectId; key: string; name: string; permissions: string[] };

export async function loadAccess(adminId: string): Promise<Access> {
  await connectToDatabase();
  const now = new Date();
  const assignments = await RoleAssignment.find({
    adminId,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
  })
    .select("roleId products")
    .lean();
  if (!assignments.length) return { grants: [] };

  const roles = await Role.find({ _id: { $in: assignments.map((row) => row.roleId) } })
    .select("key name permissions")
    .lean<RoleRow[]>();
  const byId = new Map(roles.map((role) => [String(role._id), role]));

  return {
    grants: assignments.flatMap((assignment) => {
      const role = byId.get(String(assignment.roleId));
      if (!role) return [];
      return [
        {
          roleKey: role.key,
          roleName: role.name,
          permissions: new Set(role.permissions.filter(isPlatformPermission)),
          products: normaliseScope(assignment.products),
        },
      ];
    }),
  };
}
