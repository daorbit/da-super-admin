"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { routes } from "@/config/site";
import { rolesCopy } from "@/features/roles/copy";
import { readPermissions, roleKeyFrom, roleSchema } from "@/features/roles/schemas";
import { fail, ok, type ActionState } from "@/lib/action-state";
import { formValues, invalid } from "@/lib/validation";
import { actorOf, guarded } from "@/server/actions/guarded";
import { recordAudit } from "@/server/audit/record";
import { isDuplicateKeyError } from "@/server/db/define-model";
import { ALL, coversGrant } from "@/server/rbac/access";
import { createRole, deleteRole, getRole, updateRole } from "@/server/roles/roles.service";

const manage = { permission: "admins:manage" as const, stepUp: true };

export async function createRoleAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const result = await guarded(manage, async ({ admin, context }) => {
    const parsed = roleSchema.safeParse(formValues(formData, "name", "description"));
    if (!parsed.success) return invalid(parsed.error);
    const permissions = readPermissions(formData);
    if (!permissions.length) return fail(rolesCopy.noPermissions, { permissions: [rolesCopy.noPermissions] });
    if (!coversGrant(admin.access, permissions, ALL)) return fail(rolesCopy.cannotGrant);

    try {
      const key = roleKeyFrom(parsed.data.name);
      const id = await createRole({ key, ...parsed.data, permissions, createdBy: admin.id });
      await recordAudit({ actor: actorOf(admin), action: "role.created", target: { kind: "role", id, label: parsed.data.name }, after: { key, permissions }, context });
      return ok(rolesCopy.created, { id });
    } catch (error) {
      if (isDuplicateKeyError(error)) return fail(rolesCopy.nameTaken, { name: [rolesCopy.nameTaken] });
      throw error;
    }
  });
  if (result.status === "success" && result.data?.id) {
    revalidatePath(routes.roles);
    redirect(routes.role(result.data.id));
  }
  return result;
}

export async function updateRoleAction(roleId: string, _state: ActionState, formData: FormData): Promise<ActionState> {
  return guarded(manage, async ({ admin, context }) => {
    const role = await getRole(roleId);
    if (!role) return fail(rolesCopy.notFound);
    if (role.system) return fail(rolesCopy.system);

    const parsed = roleSchema.safeParse(formValues(formData, "name", "description"));
    if (!parsed.success) return invalid(parsed.error);
    const permissions = readPermissions(formData);
    if (!permissions.length) return fail(rolesCopy.noPermissions, { permissions: [rolesCopy.noPermissions] });
    if (!coversGrant(admin.access, [...new Set([...permissions, ...role.permissions])], ALL)) return fail(rolesCopy.cannotGrant);

    await updateRole(roleId, { ...parsed.data, permissions });
    await recordAudit({
      actor: actorOf(admin),
      action: "role.updated",
      target: { kind: "role", id: roleId, label: parsed.data.name },
      before: { name: role.name, description: role.description, permissions: role.permissions },
      after: { ...parsed.data, permissions },
      context,
    });
    revalidatePath(routes.roles);
    revalidatePath(routes.role(roleId));
    return ok(rolesCopy.updated);
  });
}

export async function deleteRoleAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const roleId = String(formData.get("roleId") ?? "");
  const result = await guarded(manage, async ({ admin, context }) => {
    const role = await getRole(roleId);
    if (!role) return fail(rolesCopy.notFound);
    if (role.system) return fail(rolesCopy.system);
    if (role.assignedCount > 0) return fail(rolesCopy.inUse);

    await deleteRole(roleId);
    await recordAudit({ actor: actorOf(admin), action: "role.deleted", target: { kind: "role", id: roleId, label: role.name }, before: { permissions: role.permissions }, context });
    return ok(rolesCopy.deleted);
  });
  if (result.status === "success") {
    revalidatePath(routes.roles);
    redirect(routes.roles);
  }
  return result;
}
