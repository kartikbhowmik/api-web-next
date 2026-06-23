import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const AUTH_PAGE_PREFIXES = ["/user/login", "/user/register", "/user/forgot-password"];
const ACCESS_TOKEN_COOKIE_NAME = "accessToken";
const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";

function isAuthPage(pathname: string) {
  return AUTH_PAGE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function hasUsableAccessToken(token?: string) {
  if (!token) return false;

  try {
    const [, encodedPayload] = token.split(".");
    if (!encodedPayload) return false;

    const payload = JSON.parse(atob(encodedPayload.replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: unknown };
    return typeof payload.exp === "number" && payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function refreshUrl(request: NextRequest, returnTo: string) {
  const url = new URL("/api/v1/user/refresh", request.url);
  url.searchParams.set("returnTo", returnTo);
  return url;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;
  const hasValidAccessToken = hasUsableAccessToken(accessToken);

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    if (hasValidAccessToken) {
      return NextResponse.next();
    }

    if (refreshToken) {
      return NextResponse.redirect(refreshUrl(request, `${pathname}${search}`));
    }

    return NextResponse.redirect(new URL("/user/login?auth=required", request.url));
  }

  if (isAuthPage(pathname)) {
    if (hasValidAccessToken) {
      return NextResponse.redirect(new URL("/dashboard?already_logged_in=true", request.url));
    }

    if (refreshToken) {
      return NextResponse.redirect(refreshUrl(request, "/dashboard?already_logged_in=true"));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/user/login/:path*", "/user/register/:path*", "/user/forgot-password/:path*"],
};
