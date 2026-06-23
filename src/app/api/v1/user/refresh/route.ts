import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import { signJwt, verifyJwt } from "@/lib/jwt";
import { User, type IUser } from "@/models/User";

const ACCESS_TOKEN_COOKIE_NAME = "access_token";
const REFRESH_TOKEN_COOKIE_NAME = "refresh_token";
const LEGACY_ACCESS_TOKEN_COOKIE_NAME = "accessToken";
const LEGACY_REFRESH_TOKEN_COOKIE_NAME = "refreshToken";
const REFRESH_TOKEN_COOKIE_NAMES = [REFRESH_TOKEN_COOKIE_NAME, LEGACY_REFRESH_TOKEN_COOKIE_NAME] as const;

type RefreshPayload = {
  id?: string;
  tokenType?: string;
};

type RefreshableUser = IUser & {
  _id: unknown;
  refresh_token_hash?: string | null;
  save: () => Promise<unknown>;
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

function sha256(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function findUserByHashedRefreshToken(hashedRefreshToken: string) {
  await connectToDatabase();

  return User.findOne({ refresh_token_hash: hashedRefreshToken }).select("+refresh_token_hash") as Promise<RefreshableUser | null>;
}

async function updateUserRefreshToken(userId: unknown, newHashedRefreshToken: string) {
  await connectToDatabase();

  await User.updateOne(
    { _id: userId },
    { $set: { refresh_token_hash: newHashedRefreshToken } }
  );
}

function unauthorizedResponse(message = "Invalid or expired refresh token") {
  const response = NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 401 }
  );

  clearAuthCookies(response);
  return response;
}

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}

function clearAuthCookies(response: NextResponse) {
  for (const name of [ACCESS_TOKEN_COOKIE_NAME, REFRESH_TOKEN_COOKIE_NAME, LEGACY_ACCESS_TOKEN_COOKIE_NAME, LEGACY_REFRESH_TOKEN_COOKIE_NAME]) {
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
    ...cookieOptions(env.ACCESS_COOKIE_MAX_AGE_SECONDS),
  });

  response.cookies.set({
    name: REFRESH_TOKEN_COOKIE_NAME,
    value: refreshToken,
    ...cookieOptions(env.REFRESH_COOKIE_MAX_AGE_SECONDS),
  });

  // Keep these for compatibility with the existing login/logout routes until they are migrated.
  response.cookies.set({
    name: LEGACY_ACCESS_TOKEN_COOKIE_NAME,
    value: accessToken,
    ...cookieOptions(env.ACCESS_COOKIE_MAX_AGE_SECONDS),
  });

  response.cookies.set({
    name: LEGACY_REFRESH_TOKEN_COOKIE_NAME,
    value: refreshToken,
    ...cookieOptions(env.REFRESH_COOKIE_MAX_AGE_SECONDS),
  });
}

function successResponse(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get("returnTo");

  if (returnTo?.startsWith("/")) {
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
    const refreshToken = readFirstCookie(request, REFRESH_TOKEN_COOKIE_NAMES);

    if (!refreshToken) {
      return unauthorizedResponse("Refresh token is required");
    }

    const refreshPayload = verifyJwt({
      token: refreshToken,
      secret: env.JWT_REFRESH_SECRET,
    }) as RefreshPayload;

    if (!refreshPayload.id || refreshPayload.tokenType !== "refresh") {
      return unauthorizedResponse();
    }

    const hashedIncomingRefreshToken = sha256(refreshToken);
    const user = await findUserByHashedRefreshToken(hashedIncomingRefreshToken);

    if (!user || String(user._id) !== refreshPayload.id) {
      return unauthorizedResponse();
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
      expiresIn: "15m",
    });

    const refreshTokenRotation = signJwt({
      payload: { id: String(user._id), tokenType: "refresh" },
      secret: env.JWT_REFRESH_SECRET,
      expiresIn: "30d",
    });

    await updateUserRefreshToken(user._id, sha256(refreshTokenRotation.token));

    const response = successResponse(request);
    setAuthCookies(response, accessToken.token, refreshTokenRotation.token);

    return response;
  } catch {
    return unauthorizedResponse();
  }
}

export async function GET(request: NextRequest) {
  return handleRefresh(request);
}

export async function POST(request: NextRequest) {
  return handleRefresh(request);
}
