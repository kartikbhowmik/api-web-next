import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { getEnv } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";
import { hashPassword } from "@/lib/security";
import { User } from "@/models/User";

const createPasswordSchema = z
  .object({
    token: z.string().trim().min(1, "token is required"),
    password: z.string().trim().min(8, "password must be at least 8 characters"),
    confirmPassword: z.string().trim().min(8, "confirmPassword must be at least 8 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "password and confirmPassword must match",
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
    getEnv();

    const body = await req.json();
    const parsedBody = createPasswordSchema.safeParse(body);

    if (!parsedBody.success) {
      return badRequestResponse(parsedBody.error.issues);
    }

    const { token, password } = parsedBody.data;
    const redis = await getRedisClient();
    const redisVerifiedKey = `forgot-pass-verified:${token}`;

    const cachedValue = await redis.get(redisVerifiedKey);

    if (!cachedValue) {
      return NextResponse.json(
        {
          success: false,
          message: "Token is invalid or expired",
        },
        { status: 404 }
      );
    }

    const parsedCache = JSON.parse(cachedValue);

    if (!parsedCache?.isVerified || !parsedCache?.emailOrUserId) {
      await redis.del(redisVerifiedKey);

      return NextResponse.json(
        {
          success: false,
          message: "Token is invalid or expired",
        },
        { status: 404 }
      );
    }

    await connectToDatabase();

    const normalizedInput = parsedCache.emailOrUserId.trim().toLowerCase();
    const userQuery = {
      $or: [{ email: normalizedInput }, { username: normalizedInput }],
    };

    if (mongoose.Types.ObjectId.isValid(parsedCache.emailOrUserId)) {
      userQuery.$or.push({ _id: parsedCache.emailOrUserId });
    }

    const existingUser = await User.findOne(userQuery);

    if (!existingUser) {
      await redis.del(redisVerifiedKey);

      return NextResponse.json(
        {
          success: false,
          message: "User is not registered",
        },
        { status: 404 }
      );
    }

    const hashedPassword = await hashPassword(password);

    existingUser.password_hash = hashedPassword;
    existingUser.auth_provider = "local";
    await existingUser.save();

    await redis.del(redisVerifiedKey, `forgot-pass:${token}`);

    return NextResponse.json({
      success: true,
      message: "Password updated successfully",
    });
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
