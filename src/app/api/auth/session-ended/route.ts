import { NextResponse, type NextRequest } from "next/server";
import { routes } from "@/config/site";
import { getCurrentAdmin } from "@/server/auth/current-admin";
import { SESSION_COOKIE } from "@/server/auth/tokens";

export async function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL(routes.signIn, request.url));
  if (!(await getCurrentAdmin())) response.cookies.delete(SESSION_COOKIE);
  return response;
}
