import { importPKCS8, importSPKI, type CryptoKey } from "jose";
import { PLATFORM_ALGORITHM } from "./constants";

export type PublicKeyResolver = (kid: string | undefined) => Promise<CryptoKey | null>;

function decodePem(value: string): string {
  const trimmed = value.trim();
  return trimmed.startsWith("-----BEGIN") ? trimmed : Buffer.from(trimmed, "base64").toString("utf8");
}

export function importPrivateKey(pemOrBase64: string): Promise<CryptoKey> {
  return importPKCS8(decodePem(pemOrBase64), PLATFORM_ALGORITHM);
}

export function importPublicKey(pemOrBase64: string): Promise<CryptoKey> {
  return importSPKI(decodePem(pemOrBase64), PLATFORM_ALGORITHM);
}

export function parsePublicKeys(envValue: string | undefined): Record<string, string> {
  if (!envValue) return {};
  const parsed: unknown = JSON.parse(envValue);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Public keys must be a JSON object of kid to PEM");
  }
  return Object.fromEntries(
    Object.entries(parsed as Record<string, unknown>).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
}

export function publicKeyResolver(pemByKid: Record<string, string>): PublicKeyResolver {
  const cache = new Map<string, Promise<CryptoKey>>();
  return async (kid) => {
    if (!kid || !pemByKid[kid]) return null;
    if (!cache.has(kid)) cache.set(kid, importPublicKey(pemByKid[kid]));
    return cache.get(kid) ?? null;
  };
}
