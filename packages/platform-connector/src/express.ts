import { bearerToken, verifyAdminToken, type AdminTokenClaims, type VerifyAdminTokenOptions } from "./admin-token";
import { HEADERS } from "./constants";
import type { PlatformPermission } from "./permissions";

type RequestLike = {
  get?: (name: string) => string | undefined;
  headers: Record<string, string | string[] | undefined>;
};

type ResponseLike = {
  status: (code: number) => ResponseLike;
  json: (body: unknown) => unknown;
  locals: Record<string, unknown>;
};

type Next = (error?: unknown) => void;

const STATUS_BY_REASON = {
  missing: 401,
  invalid: 401,
  expired: 401,
  replayed: 401,
  forbidden: 403,
} as const;

function header(req: RequestLike, name: string): string | undefined {
  if (req.get) return req.get(name);
  const value = req.headers[name];
  return Array.isArray(value) ? value[0] : value;
}

export function readPlatformAdmin(res: ResponseLike): AdminTokenClaims | undefined {
  return res.locals.platformAdmin as AdminTokenClaims | undefined;
}

export function requirePlatformAdmin(
  options: Omit<VerifyAdminTokenOptions, "requiredScopes">,
  requiredScopes: PlatformPermission[] = [],
) {
  return async (req: RequestLike, res: ResponseLike, next: Next) => {
    try {
      const result = await verifyAdminToken(bearerToken(header(req, HEADERS.authorization)), {
        ...options,
        requiredScopes,
      });
      if (!result.ok) {
        res.status(STATUS_BY_REASON[result.reason]).json({ error: `platform_${result.reason}` });
        return;
      }
      res.locals.platformAdmin = result.claims;
      res.locals.idempotencyKey = header(req, HEADERS.idempotencyKey);
      next();
    } catch (error) {
      next(error);
    }
  };
}
