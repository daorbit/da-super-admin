export const PLATFORM_ISSUER = "da-super-admin";

export const PLATFORM_ALGORITHM = "ES256";

export const ADMIN_TOKEN_TTL_SECONDS = 60;

export const EVENT_TOKEN_TTL_SECONDS = 300;

export const CLOCK_TOLERANCE_SECONDS = 30;

export const CONNECTOR_API_VERSION = "v1";

export const HEADERS = {
  authorization: "authorization",
  idempotencyKey: "idempotency-key",
  requestId: "x-platform-request-id",
} as const;

export const PRODUCT_KEYS = ["pexlora", "quantalog", "da-forms", "invoicing"] as const;

export type KnownProductKey = (typeof PRODUCT_KEYS)[number];
