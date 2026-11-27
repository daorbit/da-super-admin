import {
  importPrivateKey,
  signAdminToken,
  type PlatformPermission,
} from "@da-orbit/platform-connector";
import { createPublicKey } from "node:crypto";
import { exportJWK, type CryptoKey, type JWK } from "jose";
import { env } from "@/server/env";

let privateKey: Promise<CryptoKey> | null = null;

function signingKey() {
  privateKey ??= importPrivateKey(env.signingKey.privateKey);
  return privateKey;
}

export async function publicJwks(): Promise<{ keys: JWK[] }> {
  if (!env.hasSigningKey) return { keys: [] };
  const { kid, privateKey: pem } = env.signingKey;
  const decoded = pem.trim().startsWith("-----BEGIN") ? pem : Buffer.from(pem, "base64").toString("utf8");
  const jwk = await exportJWK(createPublicKey(decoded));
  return { keys: [{ ...jwk, kid, alg: "ES256", use: "sig" }] };
}

export async function signConnectorToken(input: {
  product: string;
  admin: { id: string; email: string };
  scopes: PlatformPermission[];
  reason?: string;
}) {
  return signAdminToken({
    privateKey: await signingKey(),
    kid: env.signingKey.kid,
    audience: input.product,
    admin: input.admin,
    scopes: input.scopes,
    reason: input.reason,
  });
}
