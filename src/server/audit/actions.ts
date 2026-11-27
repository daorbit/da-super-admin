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
  "customer.two_factor_reset": "Turned off a customer's two-step sign-in",
  "customer.screen_lock_reset": "Reset a customer's screen lock",
  "customer.role_changed": "Changed a customer's role",
  "customer.status_changed": "Suspended or reactivated a customer",
  "customer.impersonated": "Opened a customer's account",
  "customer.audience_changed": "Marked a customer internal or external",
  "customer.deleted": "Deleted a customer",
  "customer.site_slot_granted": "Granted a site slot",
  "quantalog.plan_prices_changed": "Changed Quantalog plan prices",
  "quantalog.prices_synced": "Re-priced Quantalog plans from exchange rates",
  "quantalog.addon_saved": "Saved a Quantalog add-on pack",
  "quantalog.addon_deleted": "Deleted a Quantalog add-on pack",
  "quantalog.coupon_saved": "Saved a Quantalog coupon",
  "quantalog.coupon_deleted": "Deleted a Quantalog coupon",
  "quantalog.referral_settings_changed": "Changed Quantalog referral settings",
  "quantalog.referral_decided": "Decided a Quantalog referral",
  "quantalog.referral_code_changed": "Turned a referral code on or off",
  "quantalog.demo_limit_changed": "Changed the Quantalog demo limit",
  "quantalog.alerts_changed": "Changed Quantalog system alerts",
  "quantalog.alert_tested": "Sent a test system alert",
  "quantalog.db_connection_added": "Added a database to watch",
  "quantalog.db_connection_removed": "Removed a watched database",
  "quantalog.email_sent": "Emailed Quantalog users",
  "quantalog.email_tested": "Sent a test email",
  "quantalog.incident_created": "Posted a status page incident",
  "quantalog.incident_updated": "Updated a status page incident",
  "quantalog.incident_deleted": "Deleted a status page incident",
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
