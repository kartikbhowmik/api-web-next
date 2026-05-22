import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import { verifyJwt } from "@/lib/jwt";
import { verifyTokenHash } from "@/lib/security";
import { User } from "@/models/User";

function unauthorizedResponse(message = "Unauthorized") {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    { status: 401 }
  );
}

export async function POST(req) {
  try {
    const env = getEnv();

    const refreshTokenFromCookie = req.cookies.get("refreshToken")?.value;
    const authorization = req.headers.get("authorization") ?? "";
    const refreshTokenFromBearer = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : "";

    const refreshToken = refreshTokenFromCookie || refreshTokenFromBearer;

    if (!refreshToken) {
      return unauthorizedResponse("Refresh token is required");
    }

    const refreshPayload = verifyJwt({
      token: refreshToken,
      secret: env.JWT_REFRESH_SECRET,
    });

    if (!refreshPayload?.id || refreshPayload?.tokenType !== "refresh") {
      return unauthorizedResponse("Invalid refresh token");
    }

    await connectToDatabase();

    const existingUser = await User.findById(refreshPayload.id).select("+refresh_token_hash");
    const isRefreshTokenMatched =
      Boolean(existingUser?.refresh_token_hash) &&
      (await verifyTokenHash(refreshToken, existingUser.refresh_token_hash));

    if (!existingUser || !isRefreshTokenMatched) {
      return unauthorizedResponse("Invalid refresh token");
    }

    existingUser.refresh_token_hash = null;
    await existingUser.save();

    const response = NextResponse.json(
      {
        success: true,
        message: "Logout successful",
      },
      { status: 200 }
    );

    const isProduction = process.env.NODE_ENV === "production";

    response.cookies.set({
      name: "accessToken",
      value: "",
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    response.cookies.set({
      name: "refreshToken",
      value: "",
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch {
    return unauthorizedResponse("Invalid or expired refresh token");
  }
}
