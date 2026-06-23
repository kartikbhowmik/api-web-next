import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import { signJwt, verifyJwt } from "@/lib/jwt";
import { hashToken, verifyTokenHash } from "@/lib/security";
import { User, type IUser } from "@/models/User";

const ACCESS_TOKEN_COOKIE_NAME = "accessToken";
const REFRESH_TOKEN_COOKIE_NAME = "refreshToken";
const ACCESS_TOKEN_COOKIE_NAMES = [ACCESS_TOKEN_COOKIE_NAME, "access_token"] as const;
const REFRESH_TOKEN_COOKIE_NAMES = [REFRESH_TOKEN_COOKIE_NAME, "refresh_token"] as const;

type RefreshPayload = {
  id?: string;
  tokenType?: string;
};

type RefreshableUser = IUser & {
  _id: unknown;
  refresh_token_hash?: string | null;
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

async function findRefreshableUser(userId: string) {
  await connectToDatabase();

  return User.findOne({ _id: userId, status: "active" }).select("+refresh_token_hash") as Promise<RefreshableUser | null>;
}

function unauthorizedResponse(request?: NextRequest, message = "Invalid or expired refresh token") {
  const returnTo = request?.nextUrl.searchParams.get("returnTo");
  const response = request && returnTo?.startsWith("/") && !returnTo.startsWith("//")
    ? NextResponse.redirect(new URL("/user/login?auth=required", request.url))
    : NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 401 }
  );

  clearAuthCookies(response);
  return response;
}

function cookieOptions(maxAge: number, sameSite: "lax" | "strict" = "strict") {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite,
    path: "/",
    maxAge,
  };
}

function clearAuthCookies(response: NextResponse) {
  for (const name of [...ACCESS_TOKEN_COOKIE_NAMES, ...REFRESH_TOKEN_COOKIE_NAMES]) {
    response.cookies.set({
      name,
      value: "",
      ...cookieOptions(0),
    });
  }
}

function setAuthCookies(response: NextResponse, accessToken: string, refreshToken: string) {
  const env = getEnv();

  response.cookies.set({
    name: ACCESS_TOKEN_COOKIE_NAME,
    value: accessToken,
    ...cookieOptions(env.ACCESS_COOKIE_MAX_AGE_SECONDS, "lax"),
  });

  response.cookies.set({
    name: REFRESH_TOKEN_COOKIE_NAME,
    value: refreshToken,
    ...cookieOptions(env.REFRESH_COOKIE_MAX_AGE_SECONDS),
  });

  // Remove older snake_case cookies so only one token pair remains authoritative.
  for (const staleCookieName of ["access_token", "refresh_token"] as const) {
    response.cookies.set({
      name: staleCookieName,
      value: "",
      ...cookieOptions(0),
    });
  }
}

function successResponse(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get("returnTo");

  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return NextResponse.redirect(new URL(returnTo, request.url));
  }

  return NextResponse.json(
    {
      success: true,
      message: "Token refresh successful",
    },
    { status: 200 }
  );
}

async function handleRefresh(request: NextRequest) {
  try {
    const env = getEnv();
    const incomingRefreshToken = readFirstCookie(request, REFRESH_TOKEN_COOKIE_NAMES);

    if (!incomingRefreshToken) {
      return unauthorizedResponse(request, "Refresh token is required");
    }

    const refreshPayload = verifyJwt({
      token: incomingRefreshToken,
      secret: env.JWT_REFRESH_SECRET,
    }) as RefreshPayload;

    if (!refreshPayload.id || refreshPayload.tokenType !== "refresh") {
      return unauthorizedResponse(request);
    }

    const user = await findRefreshableUser(refreshPayload.id);

    if (!user?.refresh_token_hash || String(user._id) !== refreshPayload.id) {
      return unauthorizedResponse(request);
    }

    const isRefreshTokenValid = await verifyTokenHash(incomingRefreshToken, user.refresh_token_hash);

    if (!isRefreshTokenValid) {
      return unauthorizedResponse(request);
    }

    const jwtPayload = {
      id: String(user._id),
      email: user.email,
      username: user.username,
      role: user.role,
    };

    const accessToken = signJwt({
      payload: jwtPayload,
      secret: env.JWT_ACCESS_SECRET,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    });

    const refreshTokenRotation = signJwt({
      payload: { id: String(user._id), tokenType: "refresh" },
      secret: env.JWT_REFRESH_SECRET,
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    });

    user.refresh_token_hash = await hashToken(refreshTokenRotation.token);
    user.last_login = new Date();
    await user.save();

    const response = successResponse(request);
    setAuthCookies(response, accessToken.token, refreshTokenRotation.token);

    return response;
  } catch {
    return unauthorizedResponse(request);
  }
}

export async function GET(request: NextRequest) {
  return handleRefresh(request);
}

export async function POST(request: NextRequest) {
  return handleRefresh(request);
}
