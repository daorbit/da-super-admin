export const authCopy = {
  invalidLogin: "Email or password is incorrect.",
  locked: "Too many attempts. Try again in 15 minutes.",
  invalidCode: "That code didn't work. Check your authenticator app and try again.",
  pendingExpired: "Your sign-in took too long. Start again.",
  inviteInvalid: "This invite has expired or was already used. Ask an administrator for a new one.",
  inviteTaken: "An administrator with this email already exists.",
  passwordsDiffer: "The passwords don't match.",
  passwordChanged: "Password changed. Your other devices were signed out.",
  wrongPassword: "Your current password is incorrect.",
  stepUpDone: "Identity confirmed.",
  sessionRevoked: "Device signed out.",
  heroTitle: "Run every DA Orbit product from one place.",
  heroText: "Quantalog, Pexlora, DA Forms and Invoicing: people, plans, payments and health, without opening four dashboards.",
  restricted: "Restricted system. Every sign-in and action is recorded.",
  help: "Locked out or lost your authenticator? Ask another administrator to reset your access.",
};

export const AUTH_FEATURES = [
  { key: "two-step", title: "Two-step sign-in, always", text: "A code from your authenticator app on every sign-in and before sensitive actions." },
  { key: "audit", title: "A log nobody can quietly edit", text: "Each action is chained to the one before it, so changes are detectable." },
  { key: "scope", title: "Access by role and product", text: "Invite-only accounts, each limited to the products it needs." },
] as const;
