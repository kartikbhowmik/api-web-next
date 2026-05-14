import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const COURSE_CLASS_KEY_PREFIX = 'course:';

const routeParamsSchema = z.object({
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/),
  number: z.coerce.number().int().positive().max(10_000),
});

const courseClassSchema = z.object({
  title: z.string().trim().min(1).max(200),
  classVdo: z.string().trim().min(1).max(500),
  ad: z.object({
    link: z.string().trim().url().max(2_048),
    img: z.string().trim().url().max(2_048),
  }),
  publishDate: z.string().trim().min(1).max(80),
  body: z.string().min(1),
});

type JsonBody = Record<string, unknown>;

function buildCourseClassKey(slug: string, classNumber: number) {
  return `${COURSE_CLASS_KEY_PREFIX}${slug}:class:${classNumber}`;
}

function jsonResponse(body: JsonBody, status: number) {
  return NextResponse.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; number: string }> }
) {
  try {
    getEnv();

    const parsedParams = routeParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return jsonResponse(
        {
          success: false,
          message: 'Invalid course slug or class number',
        },
        400
      );
    }

    const { slug, number: classNumber } = parsedParams.data;
    const redis = await getRedisClient();
    const cachedValue = await redis.get(buildCourseClassKey(slug, classNumber));

    if (!cachedValue) {
      return jsonResponse(
        {
          success: false,
          message: 'Class not found for this course',
        },
        404
      );
    }

    const parsedJson: unknown = JSON.parse(cachedValue);
    const courseClass = courseClassSchema.parse(parsedJson);

    return jsonResponse(
      {
        success: true,
        message: 'Class fetched successfully',
        data: courseClass,
      },
      200
    );
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof z.ZodError) {
      console.error('Invalid Redis payload for GET /api/v1/courses/[slug]/class/[number]', error);

      return jsonResponse(
        {
          success: false,
          message: 'Class data is unavailable or invalid',
        },
        502
      );
    }

    console.error('GET /api/v1/courses/[slug]/class/[number] failed', error);

    return jsonResponse(
      {
        success: false,
        message: 'Unable to fetch class at the moment',
      },
      500
    );
  }
}
