import { isPlatformPermission } from "@da-orbit/platform-connector";
import { Types } from "mongoose";
import { connectToDatabase } from "@/server/db/connect";
import { Role } from "@/server/db/models/Role";
import { RoleAssignment } from "@/server/db/models/RoleAssignment";
import { normaliseScope, type Access } from "@/server/rbac/access";

type GrantRow = { products: string[] | null; role: { key: string; name: string; permissions: string[] } };

export async function loadAccess(adminId: string): Promise<Access> {
  if (!Types.ObjectId.isValid(adminId)) return { grants: [] };
  await connectToDatabase();
  const rows = await RoleAssignment.aggregate<GrantRow>([
    { $match: { adminId: new Types.ObjectId(adminId), $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] } },
    { $lookup: { from: Role.collection.name, localField: "roleId", foreignField: "_id", as: "role", pipeline: [{ $project: { key: 1, name: 1, permissions: 1 } }] } },
    { $unwind: "$role" },
    { $project: { products: 1, role: 1 } },
  ]);

  return {
    grants: rows.map((row) => ({
      roleKey: row.role.key,
      roleName: row.role.name,
      permissions: new Set(row.role.permissions.filter(isPlatformPermission)),
      products: normaliseScope(row.products),
    })),
  };
}
