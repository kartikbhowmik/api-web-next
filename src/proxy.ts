import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const AUTH_PAGE_PREFIXES = ["/user/login", "/user/register", "/user/forgot-password"];

function isAuthPage(pathname: string) {
  return AUTH_PAGE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoggedIn = Boolean(request.cookies.get("accessToken")?.value);

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/user/login?auth=required", request.url));
    }
    return NextResponse.next();
  }

  if (isAuthPage(pathname) && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard?already_logged_in=true", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/user/login/:path*", "/user/register/:path*", "/user/forgot-password/:path*"],
};
