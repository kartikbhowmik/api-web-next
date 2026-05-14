import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const COURSE_KEY_PREFIX = 'course:';
const NOTES_KEY_SUFFIX = ':notes';

const routeParamsSchema = z.object({
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/),
  number: z.coerce.number().int().positive().max(10_000),
});

const noteSchema = z.object({
  name: z.string().trim().min(1).max(160),
  size: z.string().trim().min(1).max(40),
  fileKey: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .regex(/^\/private\/notes\/(?!.*(?:^|\/)\.\.?(?:\/|$))[A-Za-z0-9._~!$&'()*+,;=:@/-]+$/),
});

const notesSchema = z.array(noteSchema).max(100);

type JsonBody = Record<string, unknown>;

function buildCourseClassNotesKey(slug: string, classNumber: number) {
  return `${COURSE_KEY_PREFIX}${slug}:class:${classNumber}${NOTES_KEY_SUFFIX}`;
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
    const cachedValue = await redis.get(buildCourseClassNotesKey(slug, classNumber));

    if (!cachedValue) {
      return jsonResponse(
        {
          success: false,
          message: 'Notes not found for this course class',
        },
        404
      );
    }

    const parsedJson: unknown = JSON.parse(cachedValue);
    const notes = notesSchema.parse(parsedJson);

    return jsonResponse(
      {
        success: true,
        message: 'Notes fetched successfully',
        data: notes,
      },
      200
    );
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof z.ZodError) {
      console.error('Invalid Redis payload for GET /api/v1/courses/[slug]/class/[number]/notes', error);

      return jsonResponse(
        {
          success: false,
          message: 'Notes data is unavailable or invalid',
        },
        502
      );
    }

    console.error('GET /api/v1/courses/[slug]/class/[number]/notes failed', error);

    return jsonResponse(
      {
        success: false,
        message: 'Unable to fetch notes at the moment',
      },
      500
    );
  }
}
