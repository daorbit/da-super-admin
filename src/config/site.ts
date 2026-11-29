export const site = {
  name: "DA Orbit Console",
  brand: "DA Orbit",
  shortName: "Console",
  logo: "/logo.png",
} as const;

export const routes = {
  home: "/",
  signIn: "/signin",
  sessionEnded: "/api/auth/session-ended",
  verify: "/verify",
  invite: (token: string) => `/invite/${token}`,
  products: "/products",
  product: (key: string) => `/products/${key}`,
  admins: "/admins",
  invites: "/admins/invites",
  roles: "/roles",
  newRole: "/roles/new",
  role: (id: string) => `/roles/${id}`,
  audit: "/audit",
  users: "/users",
  user: (product: string, id: string) => `/users/${product}/${encodeURIComponent(id)}`,
  subscriptions: "/subscriptions",
  payments: "/payments",
  settings: "/settings",
  quantalog: {
    email: "/quantalog/email",
    plans: "/quantalog/plans",
    addons: "/quantalog/addons",
    coupons: "/quantalog/coupons",
    referrals: "/quantalog/referrals",
    demo: "/quantalog/demo",
    database: "/quantalog/database",
    alerts: "/quantalog/alerts",
    status: "/quantalog/status",
  },
  pexlora: {
    reviews: "/pexlora/reviews",
    plans: "/pexlora/plans",
  },
} as const;

export const publicPaths = ["/signin", "/verify", "/invite"] as const;

export const SESSION_IDLE_MINUTES = 30;
export const SESSION_MAX_HOURS = 12;
export const STEP_UP_MINUTES = 5;
export const STEP_UP_REQUIRED = false;
export const PENDING_LOGIN_MINUTES = 10;
export const INVITE_VALID_HOURS = 72;
export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_HINT = `At least ${PASSWORD_MIN_LENGTH} characters.`;
export const AUDIT_PAGE_SIZE = 50;
