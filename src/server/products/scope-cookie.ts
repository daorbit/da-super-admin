import "server-only";
import { cookies } from "next/headers";
import { ALL_PRODUCTS, SCOPE_COOKIE, SCOPE_COOKIE_MAX_AGE } from "@/config/scope";
import { env } from "@/server/env";

export async function readScopeCookie(): Promise<string> {
  return (await cookies()).get(SCOPE_COOKIE)?.value ?? ALL_PRODUCTS;
}

export async function writeScopeCookie(key: string) {
  (await cookies()).set(SCOPE_COOKIE, key, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: SCOPE_COOKIE_MAX_AGE,
  });
}
