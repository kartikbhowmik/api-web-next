import { NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { getRedisClient } from "@/lib/redis";
import { getEnv } from "@/lib/env";
import { generateOtp, hashOtp } from "@/lib/security";
import { sendForgotPasswordOtpEmail } from "@/lib/mailer";
import { User } from "@/models/User";

const OTP_MAX_ATTEMPTS = 3;

const forgotPasswordSchema = z.object({
  emailOrUserId: z.string().trim().min(1, "emailOrUserId is required"),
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
    const parsedBody = forgotPasswordSchema.safeParse(body);

    if (!parsedBody.success) {
      return badRequestResponse(parsedBody.error.issues);
    }

    const { emailOrUserId } = parsedBody.data;

    await connectToDatabase();

    const normalizedInput = emailOrUserId.trim().toLowerCase();
    const userQuery = {
      $or: [{ email: normalizedInput }, { username: normalizedInput }],
    };

    if (mongoose.Types.ObjectId.isValid(emailOrUserId)) {
      userQuery.$or.push({ _id: emailOrUserId });
    }

    const existingUser = await User.findOne(userQuery).lean();

    if (!existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User is not registered",
        },
        { status: 404 }
      );
    }

    const otp = generateOtp();
    const hashedOTP = await hashOtp(otp);
    const token = uuidv4();

    const redis = await getRedisClient();
    const { OTP_TTL_SECONDS } = getEnv();
    const redisKey = `forgot-pass:${token}`;

    await redis.set(
      redisKey,
      JSON.stringify({
        emailOrUserId,
        hashedOTP,
        attemptLeft: OTP_MAX_ATTEMPTS,
      }),
      {
        EX: OTP_TTL_SECONDS,
      }
    );

    const fullname = existingUser.full_name || existingUser.username || "there";

    await sendForgotPasswordOtpEmail({
      to: existingUser.email,
      fullname,
      otp,
    });

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully",
      data: {
        token,
        expiresInSeconds: OTP_TTL_SECONDS,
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
