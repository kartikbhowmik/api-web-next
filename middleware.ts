import { NextResponse, type NextRequest } from "next/server";

const ACCESS_TOKEN_COOKIE_NAMES = ["access_token", "accessToken"] as const;
const REFRESH_ROUTE_PATHNAME = "/api/v1/user/refresh";

type JwtPayload = {
  exp?: number;
};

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

function rewriteToRefresh(request: NextRequest) {
  const refreshUrl = request.nextUrl.clone();
  refreshUrl.pathname = REFRESH_ROUTE_PATHNAME;
  refreshUrl.searchParams.set("returnTo", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  refreshUrl.searchParams.set("method", request.method);

  return NextResponse.rewrite(refreshUrl);
}

export default async function middleware(request: NextRequest) {
  const accessToken = readFirstCookie(request, ACCESS_TOKEN_COOKIE_NAMES);

  if (!accessToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    await verifyAccessToken(accessToken);
    return NextResponse.next();
  } catch (error) {
    if (isJwtExpiredError(error)) {
      return rewriteToRefresh(request);
    }

    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/api/v1/admin/:path*",
    "/api/v1/s3/:path*",
  ],
};
