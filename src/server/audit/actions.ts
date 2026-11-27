export const AUDIT_ACTIONS = {
  "admin.login": "Signed in",
  "admin.login_failed": "Failed sign-in",
  "admin.logout": "Signed out",
  "admin.step_up": "Confirmed identity",
  "admin.step_up_failed": "Failed identity check",
  "admin.password_changed": "Changed password",
  "admin.session_revoked": "Signed out a device",
  "admin.invited": "Invited an administrator",
  "admin.invite_revoked": "Withdrew an invite",
  "admin.invite_accepted": "Accepted an invite",
  "admin.disabled": "Disabled an administrator",
  "admin.enabled": "Re-enabled an administrator",
  "admin.role_granted": "Granted a role",
  "admin.role_revoked": "Removed a role",
  "role.created": "Created a role",
  "role.updated": "Changed a role",
  "role.deleted": "Deleted a role",
  "product.updated": "Changed a product",
  "product.status_changed": "Changed a product's status",
  "customer.viewed": "Viewed a customer",
  "system.seeded": "Seeded the platform",
  "access.denied": "Was refused an action",
} as const;

export type AuditAction = keyof typeof AUDIT_ACTIONS;

export function auditActionLabel(action: string): string {
  return AUDIT_ACTIONS[action as AuditAction] ?? action;
}

export function isAuditAction(value: unknown): value is AuditAction {
  return typeof value === "string" && value in AUDIT_ACTIONS;
}
