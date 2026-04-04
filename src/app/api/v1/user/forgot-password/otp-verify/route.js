import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getEnv } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";

const OTP_VERIFY_TTL_SECONDS = 300;
const OTP_MAX_ATTEMPTS = 3;

const otpVerifySchema = z.object({
  token: z.string().trim().min(1, "token is required"),
  otp: z.string().trim().regex(/^\d{6}$/, "otp must be a 6-digit number"),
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
    const redisOldKey = `forgot-pass:${token}`;

    const cachedValue = await redis.get(redisOldKey);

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

    if (!parsedCache?.hashedOTP || !parsedCache?.emailOrUserId) {
      await redis.del(redisOldKey);

      return NextResponse.json(
        {
          success: false,
          message: "Token is invalid or expired",
        },
        { status: 404 }
      );
    }

    const isOtpValid = await bcrypt.compare(otp, parsedCache.hashedOTP);

    if (!isOtpValid) {
      const attemptsLeft = Math.max((parsedCache.attemptLeft ?? OTP_MAX_ATTEMPTS) - 1, 0);

      if (attemptsLeft === 0) {
        await redis.del(redisOldKey);

        return NextResponse.json(
          {
            success: false,
            message: "OTP verification failed. Maximum attempts exceeded",
            data: {
              attemptsLeft,
            },
          },
          { status: 429 }
        );
      }

      const ttl = await redis.ttl(redisOldKey);

      await redis.set(
        redisOldKey,
        JSON.stringify({
          ...parsedCache,
          attemptLeft: attemptsLeft,
        }),
        ttl > 0 ? { EX: ttl } : undefined
      );

      return NextResponse.json(
        {
          success: false,
          message: "OTP is incorrect",
          data: {
            attemptsLeft,
          },
        },
        { status: 400 }
      );
    }

    const redisVerifiedKey = `forgot-pass-verified:${token}`;

    await redis.set(
      redisVerifiedKey,
      JSON.stringify({
        emailOrUserId: parsedCache.emailOrUserId,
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
