import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { getRedisClient } from "@/lib/redis";
import { getEnv } from "@/lib/env";
import { hashPassword } from "@/lib/security";
import { sendWelcomeEmail } from "@/lib/mailer";
import User from "@/models/User";
import { send } from "process";
import { email } from "zod/v4";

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
    const redisKey = `register:${token}`;

    const cachedValue = await redis.get(redisKey);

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

    if (!parsedCache?.isVerified) {
      return NextResponse.json(
        {
          success: false,
          message: "OTP is not verified",
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const hashedPassword = await hashPassword(password);

    await User.create({
      fullname: parsedCache.fullname,
      email: parsedCache.email,
      hashed_password: hashedPassword
    })

    await sendWelcomeEmail({ to: parsedCache.email, fullname: parsedCache.fullname });
    
    await redis.del(redisKey);

    return NextResponse.json(
      {
        success: true,
        message: "User registered successfully",
      },
      { status: 201 }
    );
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