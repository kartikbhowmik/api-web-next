import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const policySlugSchema = z.enum(['about-us', 'privacy-policy', 'refund-policy', 'disclaimer']);

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    getEnv();
    const redis = await getRedisClient();

    const parsedParams = z.object({ slug: policySlugSchema }).safeParse(await params);

    if (!parsedParams.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid policy page slug',
        },
        { status: 400 }
      );
    }

    const { slug } = parsedParams.data;
    const primaryKey = `page:${slug}`;
    const fallbackKey = slug;

    const cachedHtml = (await redis.get(primaryKey)) ?? (await redis.get(fallbackKey));

    if (!cachedHtml) {
      return NextResponse.json(
        {
          success: false,
          message: 'Policy page not found in cache',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Policy page fetched successfully',
        data: {
          slug,
          html: cachedHtml,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/policy-pages/[slug] failed', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch policy page at the moment',
      },
      { status: 500 }
    );
  }
}
