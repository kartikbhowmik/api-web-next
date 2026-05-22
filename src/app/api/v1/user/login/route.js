import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import { signJwt } from "@/lib/jwt";
import { hashToken, verifyPassword } from "@/lib/security";
import { User } from "@/models/User";

const loginSchema = z
  .object({
    emailOrUserid: z.string().trim().min(1, "email or username is required"),
    password: z.string().trim().min(8, "Password length at least 8 characters"),
    clientType: z.enum(["web", "mobile"]).default("web")
  })
  .superRefine((value, ctx) => {
    if (!value.emailOrUserid) {
      ctx.addIssue({
        code: "custom",
        path: ["emailOrUserid"],
        message: "emailOrUserid is required",
      });
    }

    if (!value.password) {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "password is required",
      });
    }
  });

function badRequestResponse(issues) {
  return NextResponse.json(
    {
      success: false,
      message: "Validation failed",
      errors: issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    },
    { status: 400 }
  );
}

export async function POST(req) {
  try {
    const env = getEnv();

    const body = await req.json();
    const parsedBody = loginSchema.safeParse(body);

    if (!parsedBody.success) {
      return badRequestResponse(parsedBody.error.issues);
    }

    const emailOrUserid = (
      parsedBody.data.emailOrUserid ?? ""
    ).trim();
    const password = (parsedBody.data.password ?? "").trim();

    await connectToDatabase();

    const normalizedInput = emailOrUserid.toLowerCase();
    const userQuery = {
      $or: [{ email: normalizedInput }, { username: normalizedInput }],
    };

    if (mongoose.Types.ObjectId.isValid(emailOrUserid)) {
      userQuery.$or.push({ _id: emailOrUserid });
    }

    const user = await User.findOne(userQuery).select("+password_hash +refresh_token_hash");

    if (!user || user.auth_provider !== "local") {
      return NextResponse.json(
        {
          success: false,
          message: "User is not registered",
        },
        { status: 404 }
      );
    }

    const isPasswordValid = await verifyPassword(password, user.password_hash);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid credentials",
        },
        { status: 401 }
      );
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

    const refreshToken = signJwt({
      payload: { id: String(user._id), tokenType: "refresh" },
      secret: env.JWT_REFRESH_SECRET,
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    });

    user.refresh_token_hash = await hashToken(refreshToken.token);
    user.last_login = new Date();
    await user.save();

    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: String(user._id),
            full_name: user.full_name,
            username: user.username,
            email: user.email,
          },
          accessToken: accessToken.token,
          accessTokenExpiresAt: accessToken.exp,
          refreshToken: parsedBody.data.clientType === "mobile" ? refreshToken.token : undefined,
        },
      },
      { status: 200 }
    );

    const isProduction = process.env.NODE_ENV === "production";

    response.cookies.set({
      name: "accessToken",
      value: accessToken.token,
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
      maxAge: env.ACCESS_COOKIE_MAX_AGE_SECONDS,
    });

    response.cookies.set({
      name: "refreshToken",
      value: refreshToken.token,
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      path: "/",
      maxAge: env.REFRESH_COOKIE_MAX_AGE_SECONDS,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
