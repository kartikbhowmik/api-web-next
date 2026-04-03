import { NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

const schema = z.object({
  fullname: z.string().min(3),
  email: z.string().email(),
});

export async function POST(req) {
  console.log(req)
  
 try {
    const body = await req.json();

    // Validate
    const result = schema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors },
        { status: 400 }
      );
    }

    const { fullname, email } = result.data;

    // Check user in DB (pseudo)
    const userExists = false; // replace with DB query
    if (userExists) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 }
      );
    }

    // Generate OTP & token
    const otp = Math.floor(100000 + Math.random() * 900000);
    const token = uuidv4();

    // Store in Redis
    await redis.set(
      `register:${token}`,
      JSON.stringify({ fullname, email, otp }),
      { EX: 600 }
    );

    // Send email (pseudo)
    console.log(`OTP for ${email}: ${otp}`);

    return NextResponse.json({
      message: "OTP sent successfully",
      token,
    });
 } catch (error) {
     return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
 }   
}