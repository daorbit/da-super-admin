import "server-only";
import type { InviteRow } from "@/features/admins/components/InvitesCard";
import { listAdmins } from "@/server/admins/admins.service";
import { listOpenInvites } from "@/server/admins/invites";
import { heldPermissions, normaliseScope, type Access } from "@/server/rbac/access";
import { listProducts } from "@/server/products/products.service";
import { listRoles } from "@/server/roles/roles.service";

export async function loadTeam(access: Access) {
  const [admins, invites, roles, products] = await Promise.all([listAdmins(), listOpenInvites(), listRoles(), listProducts()]);
  const roleNames = new Map(roles.map((role) => [role.id, role.name]));
  const held = heldPermissions(access);

  return {
    admins,
    roles,
    invites: invites.map<InviteRow>((invite) => ({
      id: String(invite._id),
      email: invite.email,
      roleName: roleNames.get(String(invite.roleId)) ?? "Unknown role",
      products: normaliseScope(invite.products),
      expiresAt: invite.expiresAt,
      createdAt: invite.createdAt,
    })),
    grantableRoles: roles
      .filter((role) => role.permissions.every((permission) => held.has(permission)))
      .map((role) => ({ id: role.id, name: role.name, description: role.description })),
    products: products.map((product) => ({ key: product.key, name: product.name })),
    productNames: Object.fromEntries(products.map((product) => [product.key, product.name])),
  };
}

export type TeamData = Awaited<ReturnType<typeof loadTeam>>;
