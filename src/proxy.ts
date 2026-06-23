import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const AUTH_PAGE_PREFIXES = ["/user/login", "/user/register", "/user/forgot-password"];
const ACCESS_TOKEN_COOKIE_NAMES = ["accessToken", "access_token"] as const;
const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";
const REFRESH_ROUTE_PATHNAME = "/api/v1/user/refresh";

type JwtPayload = {
  exp?: number;
};

function isAuthPage(pathname: string) {
  return AUTH_PAGE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function isDashboardRoute(pathname: string) {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

function readFirstCookie(request: NextRequest, names: readonly string[]) {
  for (const name of names) {
    const value = request.cookies.get(name)?.value;

    if (value) {
      return value;
    }
  }

  return undefined;
}

function base64UrlToBytes(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function base64UrlToString(value: string) {
  return new TextDecoder().decode(base64UrlToBytes(value));
}

function bytesToBase64Url(bytes: ArrayBuffer) {
  const byteArray = new Uint8Array(bytes);
  let binary = "";

  for (const byte of byteArray) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function verifyAccessToken(token: string) {
  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid token format");
  }

  const [encodedHeader, encodedPayload, providedSignature] = parts;
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret) {
    throw new Error("JWT_ACCESS_SECRET is required");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`)
  );

  if (bytesToBase64Url(signature) !== providedSignature) {
    throw new Error("Invalid token signature");
  }

  const payload = JSON.parse(base64UrlToString(encodedPayload)) as JwtPayload;

  if (typeof payload.exp !== "number" || payload.exp < Math.floor(Date.now() / 1000)) {
    const expiredError = new Error("ERR_JWT_EXPIRED");
    expiredError.name = "JWTExpired";
    throw expiredError;
  }

  return payload;
}

function isJwtExpiredError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return error.message === "ERR_JWT_EXPIRED" || error.name === "JWTExpired";
}

function refreshUrl(request: NextRequest, returnTo: string) {
  const url = new URL(REFRESH_ROUTE_PATHNAME, request.url);
  url.searchParams.set("returnTo", returnTo);
  url.searchParams.set("method", request.method);
  return url;
}

async function hasVerifiedAccessToken(accessToken: string | undefined) {
  if (!accessToken) {
    return false;
  }

  await verifyAccessToken(accessToken);
  return true;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const accessToken = readFirstCookie(request, ACCESS_TOKEN_COOKIE_NAMES);
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value;

  if (isAuthPage(pathname)) {
    try {
      if (await hasVerifiedAccessToken(accessToken)) {
        return NextResponse.redirect(new URL("/dashboard?already_logged_in=true", request.url));
      }
    } catch {
      if (refreshToken) {
        return NextResponse.redirect(refreshUrl(request, "/dashboard?already_logged_in=true"));
      }
    }

    return NextResponse.next();
  }

  try {
    if (await hasVerifiedAccessToken(accessToken)) {
      return NextResponse.next();
    }
  } catch (error) {
    if (isJwtExpiredError(error) && refreshToken) {
      return NextResponse.redirect(refreshUrl(request, `${pathname}${search}`));
    }
  }

  if (isDashboardRoute(pathname)) {
    if (refreshToken) {
      return NextResponse.redirect(refreshUrl(request, `${pathname}${search}`));
    }

    return NextResponse.redirect(new URL("/user/login?auth=required", request.url));
  }

  return NextResponse.redirect(new URL("/user/login", request.url));
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/v1/admin/:path*",
    "/api/v1/s3/:path*",
    "/user/login/:path*",
    "/user/register/:path*",
    "/user/forgot-password/:path*",
  ],
};
