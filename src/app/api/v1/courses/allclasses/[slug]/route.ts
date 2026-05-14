import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CACHE_KEY_PREFIX = 'course:allclasses:';

const routeParamsSchema = z.object({
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/),
});

const classSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/),
});

const allClassesSchema = z.array(classSchema);

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    getEnv();

    const parsedParams = routeParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return jsonResponse(
        {
          success: false,
          message: 'Invalid course slug',
        },
        400
      );
    }

    const { slug } = parsedParams.data;
    const redis = await getRedisClient();
    const cachedValue = await redis.get(`${CACHE_KEY_PREFIX}${slug}`);

    if (!cachedValue) {
      return jsonResponse(
        {
          success: false,
          message: 'All Classes not found for this course',
        },
        404
      );
    }

    const parsedJson = JSON.parse(cachedValue);
    const allClasses = allClassesSchema.parse(parsedJson);

    return jsonResponse(
      {
        success: true,
        message: 'All Classes fetched successfully',
        data: allClasses,
      },
      200
    );
  } catch (error) {
    console.error('GET /api/v1/courses/allclasses/[slug] failed', error);

    return jsonResponse(
      {
        success: false,
        message: 'Unable to fetch All Classes at the moment',
      },
      500
    );
  }
}
