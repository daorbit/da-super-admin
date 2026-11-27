import { randomUUID } from "node:crypto";
import { errors, jwtVerify, SignJWT, type CryptoKey } from "jose";
import {
  ADMIN_TOKEN_TTL_SECONDS,
  CLOCK_TOLERANCE_SECONDS,
  PLATFORM_ALGORITHM,
  PLATFORM_ISSUER,
} from "./constants";
import type { PublicKeyResolver } from "./keys";
import { isPlatformPermission, type PlatformPermission } from "./permissions";
import type { ReplayStore } from "./replay";

export type AdminTokenClaims = {
  sub: string;
  aud: string;
  email: string;
  scopes: PlatformPermission[];
  jti: string;
  iat: number;
  exp: number;
  reason?: string;
  approvalId?: string;
};

export type SignAdminTokenInput = {
  privateKey: CryptoKey;
  kid: string;
  audience: string;
  admin: { id: string; email: string };
  scopes: PlatformPermission[];
  reason?: string;
  approvalId?: string;
};

export function signAdminToken(input: SignAdminTokenInput): Promise<string> {
  const payload: Record<string, unknown> = { email: input.admin.email, scopes: input.scopes };
  if (input.reason) payload.reason = input.reason;
  if (input.approvalId) payload.approvalId = input.approvalId;

  return new SignJWT(payload)
    .setProtectedHeader({ alg: PLATFORM_ALGORITHM, kid: input.kid, typ: "JWT" })
    .setIssuer(PLATFORM_ISSUER)
    .setAudience(input.audience)
    .setSubject(input.admin.id)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_TOKEN_TTL_SECONDS}s`)
    .sign(input.privateKey);
}

export type VerifyAdminTokenOptions = {
  audience: string;
  keys: PublicKeyResolver;
  replay: ReplayStore;
  requiredScopes?: PlatformPermission[];
};

export type VerifyFailure = "missing" | "invalid" | "expired" | "replayed" | "forbidden";

export type VerifyAdminTokenResult =
  | { ok: true; claims: AdminTokenClaims }
  | { ok: false; reason: VerifyFailure };

function readClaims(payload: Record<string, unknown>): AdminTokenClaims | null {
  const { sub, aud, email, scopes, jti, iat, exp, reason, approvalId } = payload;
  if (typeof sub !== "string" || typeof aud !== "string" || typeof email !== "string") return null;
  if (typeof jti !== "string" || typeof iat !== "number" || typeof exp !== "number") return null;
  if (!Array.isArray(scopes) || !scopes.every(isPlatformPermission)) return null;
  if (exp - iat > ADMIN_TOKEN_TTL_SECONDS + CLOCK_TOLERANCE_SECONDS) return null;
  return {
    sub,
    aud,
    email,
    scopes,
    jti,
    iat,
    exp,
    ...(typeof reason === "string" && { reason }),
    ...(typeof approvalId === "string" && { approvalId }),
  };
}

export async function verifyAdminToken(
  token: string | null | undefined,
  options: VerifyAdminTokenOptions,
): Promise<VerifyAdminTokenResult> {
  if (!token) return { ok: false, reason: "missing" };

  let payload: Record<string, unknown>;
  try {
    const verified = await jwtVerify(
      token,
      async (header) => {
        const key = await options.keys(header.kid);
        if (!key) throw new errors.JWKSNoMatchingKey();
        return key;
      },
      {
        issuer: PLATFORM_ISSUER,
        audience: options.audience,
        algorithms: [PLATFORM_ALGORITHM],
        clockTolerance: CLOCK_TOLERANCE_SECONDS,
        requiredClaims: ["jti", "sub", "iat", "exp"],
      },
    );
    payload = verified.payload as Record<string, unknown>;
  } catch (error) {
    return { ok: false, reason: error instanceof errors.JWTExpired ? "expired" : "invalid" };
  }

  const claims = readClaims(payload);
  if (!claims) return { ok: false, reason: "invalid" };

  const missing = (options.requiredScopes ?? []).some((scope) => !claims.scopes.includes(scope));
  if (missing) return { ok: false, reason: "forbidden" };

  const fresh = await options.replay.claim(claims.jti, new Date((claims.exp + CLOCK_TOLERANCE_SECONDS) * 1000));
  if (!fresh) return { ok: false, reason: "replayed" };

  return { ok: true, claims };
}

export function bearerToken(header: string | null | undefined): string | null {
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token || null;
}
