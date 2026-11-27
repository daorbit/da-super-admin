import { NextResponse, type NextRequest } from "next/server";
import { publicPaths, routes } from "@/config/site";
import { withNextParam } from "@/lib/next-path";
import { SESSION_COOKIE, verifySessionToken } from "@/server/auth/tokens";

function isPublic(pathname: string) {
  return publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (!session && !isPublic(pathname)) {
    return NextResponse.redirect(new URL(withNextParam(routes.signIn, `${pathname}${search}`), request.url));
  }
  const isPageLoad = request.method === "GET" || request.method === "HEAD";
  if (session && isPageLoad && (pathname === routes.signIn || pathname === routes.verify)) {
    return NextResponse.redirect(new URL(routes.home, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
