import "server-only";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";

export type RequestContext = { ip: string; userAgent: string; requestId: string };

export async function requestContext(): Promise<RequestContext> {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  return {
    ip: forwarded || list.get("x-real-ip") || "",
    userAgent: (list.get("user-agent") ?? "").slice(0, 300),
    requestId: list.get("x-vercel-id") ?? randomUUID(),
  };
}
