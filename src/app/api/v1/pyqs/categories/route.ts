import { getEnv } from "@/lib/env";
import { getRedisClient } from "@/lib/redis";
import { NextResponse } from "next/server";

// Force Next.js to run this on every request instead of caching the JSON at build time
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // 1. Initialize Env (ensure this is synchronous or handled)
    getEnv(); 

    // 2. Get Redis client (ensure this uses a singleton pattern)
    const redis = await getRedisClient();
    const cachedValue = await redis.get('pyqs:categories');

    // 3. Handle Cache Miss
    if (!cachedValue) {
      return NextResponse.json(
        { success: false, message: 'PYQS Categories not found in cache' },
        { status: 404 }
      );
    }

    // 4. Return Data
    const parsedJson = JSON.parse(cachedValue);
    return NextResponse.json(
      { success: true, message: "PYQs Categories fetched successfully", data: parsedJson },
      { status: 200 }
    );
  } catch (error) {
    // Log the actual error for debugging
    console.error("Redis Route Error:", error);

    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error',
        // Only return specific message if it's safe
        error: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : 'Unknown error') : 'Internal Server Error'
      },
      { status: 500 }
    );
  }
}