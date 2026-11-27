"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/site";
import { SUPER_ADMIN_ROLE } from "@/config/system-roles";
import { adminsCopy } from "@/features/admins/copy";
import { grantSchema, inviteSchema, readScope, SCOPE_REQUIRED, statusSchema } from "@/features/admins/schemas";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { formValues, invalid, objectIdField } from "@/lib/validation";
import {
  findAssignment,
  getAdminSummary,
  grantRole,
  removeAssignment,
  setAdminStatus,
  wouldRemoveLastSuperAdmin,
} from "@/server/admins/admins.service";
import { createInvite, revokeInvite } from "@/server/admins/invites";
import { actorOf, guarded } from "@/server/actions/guarded";
import { recordAudit } from "@/server/audit/record";
import { connectToDatabase } from "@/server/db/connect";
import { Admin } from "@/server/db/models/Admin";
import { coversGrant, normaliseScope } from "@/server/rbac/access";
import { productKeys } from "@/server/products/products.service";
import { getRole } from "@/server/roles/roles.service";

const manage = { permission: "admins:manage" as const, stepUp: true };

function done(message: string, data?: Record<string, string>) {
  revalidatePath(routes.admins, "layout");
  revalidatePath(routes.roles);
  return ok(message, data);
}

export async function inviteAdmin(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(manage, async ({ admin, context }) => {
    const parsed = inviteSchema.safeParse(formValues(formData, "email", "roleId"));
    if (!parsed.success) return invalid(parsed.error);

    const scope = readScope(formData, await productKeys());
    if (!scope) return fail(SCOPE_REQUIRED, { products: [SCOPE_REQUIRED] });

    const role = await getRole(parsed.data.roleId);
    if (!role) return fail(adminsCopy.unknownRole, { roleId: [adminsCopy.unknownRole] });
    if (!coversGrant(admin.access, role.permissions, scope)) return fail(adminsCopy.cannotGrant);

    await connectToDatabase();
    if (await Admin.exists({ email: parsed.data.email })) return fail(adminsCopy.alreadyAdmin, { email: [adminsCopy.alreadyAdmin] });

    const { invite, url } = await createInvite({ email: parsed.data.email, roleId: role.id, products: scope, invitedBy: admin.id });
    await recordAudit({
      actor: actorOf(admin),
      action: "admin.invited",
      target: { kind: "admin_invite", id: String(invite._id), label: parsed.data.email },
      after: { role: role.key, products: scope },
      context,
    });
    return done(adminsCopy.invited, { url });
  });
}

export async function withdrawInvite(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded({ permission: "admins:manage" }, async ({ admin, context }) => {
    const id = objectIdField.safeParse(formData.get("inviteId"));
    if (!id.success) return fail(adminsCopy.notFound);
    const revoked = await revokeInvite(id.data);
    if (revoked) {
      await recordAudit({ actor: actorOf(admin), action: "admin.invite_revoked", target: { kind: "admin_invite", id: id.data, label: revoked.email }, context });
    }
    return done(adminsCopy.inviteRevoked);
  });
}

export async function changeAdminStatus(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(manage, async ({ admin, context }) => {
    const parsed = statusSchema.safeParse(formValues(formData, "adminId", "status"));
    if (!parsed.success) return fail(adminsCopy.notFound);
    const { adminId, status } = parsed.data;
    if (adminId === admin.id) return fail(adminsCopy.selfChange);

    const target = await getAdminSummary(adminId);
    if (!target) return fail(adminsCopy.notFound);
    if (status === "disabled" && (await wouldRemoveLastSuperAdmin(adminId))) return fail(adminsCopy.lastSuperAdmin);

    await setAdminStatus(adminId, status);
    await recordAudit({
      actor: actorOf(admin),
      action: status === "disabled" ? "admin.disabled" : "admin.enabled",
      target: { kind: "admin", id: adminId, label: target.email },
      before: { status: target.status },
      after: { status },
      context,
    });
    return done(status === "disabled" ? adminsCopy.disabled : adminsCopy.enabled);
  });
}

export async function grantAdminRole(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(manage, async ({ admin, context }) => {
    const parsed = grantSchema.safeParse(formValues(formData, "adminId", "roleId"));
    if (!parsed.success) return invalid(parsed.error);
    if (parsed.data.adminId === admin.id) return fail(adminsCopy.selfChange);

    const scope = readScope(formData, await productKeys());
    if (!scope) return fail(SCOPE_REQUIRED, { products: [SCOPE_REQUIRED] });

    const [role, target] = await Promise.all([getRole(parsed.data.roleId), getAdminSummary(parsed.data.adminId)]);
    if (!target) return fail(adminsCopy.notFound);
    if (!role) return fail(adminsCopy.unknownRole, { roleId: [adminsCopy.unknownRole] });
    if (!coversGrant(admin.access, role.permissions, scope)) return fail(adminsCopy.cannotGrant);

    await grantRole({ adminId: parsed.data.adminId, roleId: role.id, products: scope, grantedBy: admin.id });
    await recordAudit({
      actor: actorOf(admin),
      action: "admin.role_granted",
      target: { kind: "admin", id: parsed.data.adminId, label: target.email },
      after: { role: role.key, products: scope },
      context,
    });
    return done(adminsCopy.roleGranted);
  });
}

export async function removeAdminRole(_state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(manage, async ({ admin, context }) => {
    const id = objectIdField.safeParse(formData.get("assignmentId"));
    if (!id.success) return fail(adminsCopy.notFound);

    const assignment = await findAssignment(id.data);
    if (!assignment) return fail(adminsCopy.notFound);
    const adminId = String(assignment.adminId);
    if (adminId === admin.id) return fail(adminsCopy.selfChange);

    const [role, target] = await Promise.all([getRole(String(assignment.roleId)), getAdminSummary(adminId)]);
    const scope = normaliseScope(assignment.products);
    if (role && !coversGrant(admin.access, role.permissions, scope)) return fail(adminsCopy.cannotGrant);
    if (role?.key === SUPER_ADMIN_ROLE && (await wouldRemoveLastSuperAdmin(adminId))) return fail(adminsCopy.lastSuperAdmin);

    await removeAssignment(id.data);
    await recordAudit({
      actor: actorOf(admin),
      action: "admin.role_revoked",
      target: { kind: "admin", id: adminId, label: target?.email ?? "" },
      before: { role: role?.key ?? String(assignment.roleId), products: scope },
      context,
    });
    return done(adminsCopy.roleRemoved);
  });
}
