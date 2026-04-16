import { NextResponse } from 'next/server';
import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export async function GET() {
    try {
        getEnv();
        const redis = await getRedisClient();

        const [allRaw, pyqsRaw, blogsRaw, coursesRaw] = await Promise.all([
            redis.get("home:all"),
            redis.get("home:pyqs"),
            redis.get("home:blogs"),
            redis.get("home:courses"),
        ]);

        const parseJSON = (value: string | null) => {
            if (!value) return null;
            try {
                return JSON.parse(value);
            } catch {
                return null;
            }
        };

        const allData = parseJSON(allRaw);
        const pyqs = parseJSON(pyqsRaw);
        const blogs = parseJSON(blogsRaw);
        const courses = parseJSON(coursesRaw);

        const parsedCacheValue = {
            ...(allData && typeof allData === "object" ? allData : {}),
            ...(Array.isArray(pyqs) ? { pyqs } : {}),
            ...(Array.isArray(blogs) ? { blogs } : {}),
            ...(Array.isArray(courses) ? { courses } : {}),
        };

        return NextResponse.json(
            {
                success: true,
                message: "Home data fetched",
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
