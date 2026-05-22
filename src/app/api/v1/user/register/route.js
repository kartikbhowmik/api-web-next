import { NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { connectToDatabase } from "@/lib/mongodb";
import { getRedisClient } from "@/lib/redis";
import { getEnv } from "@/lib/env";
import { generateOtp, hashOtp } from "@/lib/security";
import { sendRegisterOtpEmail } from "@/lib/mailer";
import { User } from "@/models/User";

const OTP_MAX_ATTEMPTS = 3;

const registerSchema = z.object({
  fullname: z.string().trim().min(3, "fullname must be at least 3 characters"),
  email: z.string().trim().email("email must be valid"),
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
    const parsedBody = registerSchema.safeParse(body);

    if (!parsedBody.success) {
      return badRequestResponse(parsedBody.error.issues);
    }

    const { fullname, email } = parsedBody.data;

    await connectToDatabase();

    const existingUser = await User.findOne({ email }).lean();

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "User already registered",
        },
        { status: 409 }
      );
    }

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);
    const token = uuidv4();

    const redis = await getRedisClient();
    const { OTP_TTL_SECONDS } = getEnv();

    const redis_key = `register:${token}`

    await redis.set(
      redis_key,
      JSON.stringify({
        fullname,
        email,
        otpHash,
        attemptsLeft: OTP_MAX_ATTEMPTS,
      }),
      {
        EX: OTP_TTL_SECONDS,
      }
    );

    await sendRegisterOtpEmail({ to: email, fullname, otp });

    return NextResponse.json(
      {
        success: true,
        message: "OTP sent successfully",
        data: {
          token,
          expiresInSeconds: OTP_TTL_SECONDS,
        },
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
