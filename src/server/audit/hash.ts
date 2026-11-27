import { createHash } from "node:crypto";

export const GENESIS_HASH = "0".repeat(64);

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

function canonicalize(value: unknown): Json {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(canonicalize);
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof (record as { toHexString?: unknown }).toHexString === "function") return String(value);
    return Object.fromEntries(
      Object.keys(record)
        .filter((key) => record[key] !== undefined)
        .sort()
        .map((key) => [key, canonicalize(record[key])]),
    );
  }
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "string") return value;
  return String(value);
}

export function toPlain<T>(value: T): Json {
  return canonicalize(value);
}

export type HashedFields = {
  seq: number;
  at: Date;
  actor: { type: string; id: string; email: string };
  action: string;
  product: string;
  target: { kind: string; id: string; label: string };
  before: unknown;
  after: unknown;
  reason: string;
  outcome: string;
  ip: string;
  userAgent: string;
  requestId: string;
};

export function auditHash(prevHash: string, fields: HashedFields): string {
  return createHash("sha256").update(prevHash).update(JSON.stringify(canonicalize(fields))).digest("hex");
}
