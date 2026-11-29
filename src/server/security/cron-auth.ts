import "server-only";
import { timingSafeEqual } from "node:crypto";
import { env } from "@/server/env";

export function isCronRequest(request: Request) {
  const secret = env.cronSecret;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
