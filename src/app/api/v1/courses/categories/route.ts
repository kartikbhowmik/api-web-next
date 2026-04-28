import { z } from 'zod';
import { NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
});

const categoriesPayloadSchema = z.array(categorySchema);

export async function GET() {
  try {
    getEnv();
    const redis = await getRedisClient();
    const cachedValue = await redis.get('courses:categories');

    if (!cachedValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'Courses categories not found',
        },
        { status: 404 }
      );
    }

    const parsedJson = JSON.parse(cachedValue);
    const categories = categoriesPayloadSchema.parse(parsedJson);

    return NextResponse.json(
      {
        success: true,
        message: 'Courses categories fetched successfully',
        data: categories,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/courses/categories failed', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch Courses categories at the moment',
      },
      { status: 500 }
    );
  }
}
