import { createHash, randomUUID } from "node:crypto";
import { errors, jwtVerify, SignJWT, type CryptoKey } from "jose";
import { CLOCK_TOLERANCE_SECONDS, EVENT_TOKEN_TTL_SECONDS, PLATFORM_ALGORITHM, PLATFORM_ISSUER } from "./constants";
import type { PublicKeyResolver } from "./keys";

export const PLATFORM_EVENT_TYPES = [
  "user.created",
  "user.deleted",
  "user.status_changed",
  "subscription.changed",
  "payment.succeeded",
  "payment.failed",
  "payment.refunded",
  "catalog.applied",
] as const;

export type PlatformEventType = (typeof PLATFORM_EVENT_TYPES)[number];

export type PlatformEvent<T = Record<string, unknown>> = {
  eventId: string;
  product: string;
  type: PlatformEventType;
  occurredAt: string;
  data: T;
};

export function createEvent<T>(product: string, type: PlatformEventType, data: T, occurredAt = new Date()): PlatformEvent<T> {
  return { eventId: randomUUID(), product, type, occurredAt: occurredAt.toISOString(), data };
}

export function bodyDigest(body: string): string {
  return createHash("sha256").update(body).digest("base64url");
}

export function signProductRequest(input: {
  body: string;
  product: string;
  privateKey: CryptoKey;
  kid: string;
}): Promise<string> {
  return new SignJWT({ bodySha256: bodyDigest(input.body) })
    .setProtectedHeader({ alg: PLATFORM_ALGORITHM, kid: input.kid, typ: "JWT" })
    .setIssuer(input.product)
    .setAudience(PLATFORM_ISSUER)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(`${EVENT_TOKEN_TTL_SECONDS}s`)
    .sign(input.privateKey);
}

export type VerifyProductRequestResult =
  | { ok: true; product: string; jti: string; exp: number }
  | { ok: false; reason: "missing" | "invalid" | "expired" | "digest" };

export async function verifyProductRequest(
  token: string | null,
  body: string,
  options: { product: string; keys: PublicKeyResolver },
): Promise<VerifyProductRequestResult> {
  if (!token) return { ok: false, reason: "missing" };
  try {
    const { payload } = await jwtVerify(
      token,
      async (header) => {
        const key = await options.keys(header.kid);
        if (!key) throw new errors.JWKSNoMatchingKey();
        return key;
      },
      {
        issuer: options.product,
        audience: PLATFORM_ISSUER,
        algorithms: [PLATFORM_ALGORITHM],
        clockTolerance: CLOCK_TOLERANCE_SECONDS,
        requiredClaims: ["jti", "iat", "exp"],
      },
    );
    if (payload.bodySha256 !== bodyDigest(body)) return { ok: false, reason: "digest" };
    return { ok: true, product: options.product, jti: String(payload.jti), exp: Number(payload.exp) };
  } catch (error) {
    return { ok: false, reason: error instanceof errors.JWTExpired ? "expired" : "invalid" };
  }
}
