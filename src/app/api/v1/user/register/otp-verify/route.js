import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getEnv } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";

const OTP_VERIFY_TTL_SECONDS = 300;

const otpVerifySchema = z.object({
  token: z.string().trim().min(1, "token is required"),
  otp: z.string().trim().regex(/^\d{6}$/, "otp must be a 6-digit number")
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
    const parsedBody = otpVerifySchema.safeParse(body);

    if (!parsedBody.success) {
      return badRequestResponse(parsedBody.error.issues);
    }

    const { token, otp } = parsedBody.data;
    const redis = await getRedisClient();

    const cachedValue = await redis.get(`register:${token}`);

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
    const isOtpValid = await bcrypt.compare(otp, parsedCache.otpHash || "");

    if (!isOtpValid) {
      return NextResponse.json(
        {
          success: false,
          message: "OTP is incorrect",
        },
        { status: 400 }
      );
    }

    const redisOldKey = `register:${token}`;
    const redisKey = `register-verified:${token}`;

    await redis.set(
      redisKey,
      JSON.stringify({
        fullname: parsedCache.fullname,
        email: parsedCache.email,
        isVerified: true,
      }),
      {
        EX: OTP_VERIFY_TTL_SECONDS,
      }
    );

    await redis.del(redisOldKey);

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully",
      data: {
        token,
        expiresInSeconds: OTP_VERIFY_TTL_SECONDS,
      },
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