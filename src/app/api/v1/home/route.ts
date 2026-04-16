import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export async function GET() {
    try {
        getEnv();
        const redis = await getRedisClient();

        const cachedValue = await redis.get("home:all");

        if(!cachedValue){}


        const parsedCacheValue = JSON.parse(cachedValue);
        return NextResponse.json(
            {
                success: true,
                message: "Home data facthed",
                data: parsedCacheValue
            }, { status: 200 }
        )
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