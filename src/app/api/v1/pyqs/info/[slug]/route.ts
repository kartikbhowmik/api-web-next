import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getRedisClient } from '@/lib/redis';

const CACHE_KEY_PREFIX = 'pyqs:info:';

const slugSchema = z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/);

const pyqInfoSchema = z.object({
  metaData: z.object({
    title: z.string().min(1),
    slug: slugSchema,
    description: z.string().min(1),
  }),
  thumbnail: z.string().url(),
  demoVdo: z.string().min(1),
  freeTrialable: z.boolean(),
  trialDays: z.number().int().min(0),
  crossPrice: z.number().nonnegative(),
  price: z.number().nonnegative(),
  content: z.string().min(1),
});

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const parsedParams = z.object({ slug: slugSchema }).safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid PYQ slug', errors: parsedParams.error.flatten() },
        { status: 400 }
      );
    }

    const { slug } = parsedParams.data;
    const cacheKey = `${CACHE_KEY_PREFIX}${slug}`;

    const redis = await getRedisClient();
    const cachedValue = await redis.get(cacheKey);

    if (!cachedValue) {
      return NextResponse.json(
        { success: false, message: 'PYQ info not found' },
        { status: 404 }
      );
    }

    const parsedCachedJson = JSON.parse(cachedValue);
    const parsedData = pyqInfoSchema.safeParse(parsedCachedJson);

    if (!parsedData.success) {
      console.error('Invalid Redis payload for /api/v1/pyqs/info/[slug]', parsedData.error);
      await redis.del(cacheKey);

      return NextResponse.json(
        { success: false, message: 'PYQ info not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'PYQ info fetched successfully', data: parsedData.data },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/pyqs/info/[slug] failed', error);
    return NextResponse.json(
      { success: false, message: 'Unable to fetch PYQ info at the moment' },
      { status: 500 }
    );
  }
}
