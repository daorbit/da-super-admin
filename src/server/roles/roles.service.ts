import type { PlatformPermission } from "@da-orbit/platform-connector";
import type { Types } from "mongoose";
import { SYSTEM_ROLES } from "@/config/system-roles";
import { connectToDatabase } from "@/server/db/connect";
import { Role } from "@/server/db/models/Role";
import { RoleAssignment } from "@/server/db/models/RoleAssignment";

export type RoleView = {
  id: string;
  key: string;
  name: string;
  description: string;
  system: boolean;
  permissions: PlatformPermission[];
  assignedCount: number;
};

type RoleRow = {
  _id: Types.ObjectId;
  key: string;
  name: string;
  description: string;
  system: boolean;
  permissions: PlatformPermission[];
};

function toView(role: RoleRow, assignedCount: number): RoleView {
  return {
    id: String(role._id),
    key: role.key,
    name: role.name,
    description: role.description ?? "",
    system: role.system,
    permissions: role.permissions,
    assignedCount,
  };
}

export async function seedSystemRoles() {
  await connectToDatabase();
  await Promise.all(
    SYSTEM_ROLES.map((role) =>
      Role.updateOne(
        { key: role.key },
        { $set: { name: role.name, description: role.description, permissions: role.permissions, system: true } },
        { upsert: true },
      ),
    ),
  );
}

export async function listRoles(): Promise<RoleView[]> {
  await connectToDatabase();
  const [roles, counts] = await Promise.all([
    Role.find().sort({ system: -1, name: 1 }).lean<RoleRow[]>(),
    RoleAssignment.aggregate<{ _id: Types.ObjectId; n: number }>([{ $group: { _id: "$roleId", n: { $sum: 1 } } }]),
  ]);
  const countBy = new Map(counts.map((row) => [String(row._id), row.n]));
  return roles.map((role) => toView(role, countBy.get(String(role._id)) ?? 0));
}

export async function getRole(id: string): Promise<RoleView | null> {
  await connectToDatabase();
  const [role, assignedCount] = await Promise.all([
    Role.findById(id).lean<RoleRow>(),
    RoleAssignment.countDocuments({ roleId: id }),
  ]);
  return role ? toView(role, assignedCount) : null;
}

export async function createRole(input: {
  key: string;
  name: string;
  description: string;
  permissions: PlatformPermission[];
  createdBy: string;
}) {
  await connectToDatabase();
  const role = await Role.create({ ...input, system: false });
  return String(role._id);
}

export async function updateRole(id: string, input: { name: string; description: string; permissions: PlatformPermission[] }) {
  await connectToDatabase();
  await Role.updateOne({ _id: id, system: false }, { $set: input });
}

export async function deleteRole(id: string) {
  await connectToDatabase();
  await Role.deleteOne({ _id: id, system: false });
}
