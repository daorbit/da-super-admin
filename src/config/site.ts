export const site = {
  name: "DA Orbit Console",
  shortName: "Console",
} as const;

export const routes = {
  home: "/",
  signIn: "/signin",
  verify: "/verify",
  invite: (token: string) => `/invite/${token}`,
  products: "/products",
  product: (key: string) => `/products/${key}`,
  admins: "/admins",
  roles: "/roles",
  newRole: "/roles/new",
  role: (id: string) => `/roles/${id}`,
  audit: "/audit",
  users: "/users",
  user: (product: string, id: string) => `/users/${product}/${encodeURIComponent(id)}`,
  subscriptions: "/subscriptions",
  payments: "/payments",
  settings: "/settings",
} as const;

export const publicPaths = ["/signin", "/verify", "/invite"] as const;

export const SESSION_IDLE_MINUTES = 30;
export const SESSION_MAX_HOURS = 12;
export const STEP_UP_MINUTES = 5;
export const PENDING_LOGIN_MINUTES = 10;
export const INVITE_VALID_HOURS = 72;
export const AUDIT_PAGE_SIZE = 50;
