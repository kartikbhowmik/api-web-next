import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const COURSE_KEY_PREFIX = 'course:';
const COMMENTS_KEY_SUFFIX = 'comments';

const routeParamsSchema = z.object({
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/),
  number: z.coerce.number().int().positive().max(10_000),
});

const commentSchema = z.object({
  userDp: z.string().trim().url().max(2_048),
  userName: z.string().trim().min(1).max(120),
  commnt: z.string().trim().min(1).max(2_000),
  commentOn: z.string().trim().regex(/^\d{10,17}$/),
  totalLikes: z.number().int().nonnegative().max(1_000_000_000),
});

const commentsSchema = z
  .object({
    allowComments: z.boolean(),
    showComments: z.boolean(),
    totalComments: z.number().int().nonnegative().max(1_000_000),
    comments: z.array(commentSchema).max(500),
  })
  .superRefine((payload, context) => {
    if (payload.totalComments < payload.comments.length) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'totalComments cannot be less than returned comments length',
        path: ['totalComments'],
      });
    }
  });

type JsonBody = Record<string, unknown>;

function buildCourseClassCommentsKey(slug: string, classNumber: number) {
  return `${COURSE_KEY_PREFIX}${slug}:class:${classNumber}${COMMENTS_KEY_SUFFIX}`;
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
    const cachedValue = await redis.get(buildCourseClassCommentsKey(slug, classNumber));

    if (!cachedValue) {
      return jsonResponse(
        {
          success: false,
          message: 'Comments not found for this course class',
        },
        404
      );
    }

    const parsedJson: unknown = JSON.parse(cachedValue);
    const comments = commentsSchema.parse(parsedJson);

    return jsonResponse(
      {
        success: true,
        message: 'Comments fetched successfully',
        data: comments,
      },
      200
    );
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof z.ZodError) {
      console.error('Invalid Redis payload for GET /api/v1/courses/[slug]/class/[number]/comments', error);

      return jsonResponse(
        {
          success: false,
          message: 'Comments data is unavailable or invalid',
        },
        502
      );
    }

    console.error('GET /api/v1/courses/[slug]/class/[number]/comments failed', error);

    return jsonResponse(
      {
        success: false,
        message: 'Unable to fetch comments at the moment',
      },
      500
    );
  }
}
