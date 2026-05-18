import { NextResponse } from 'next/server';
import { z } from 'zod';

import mongoose from 'mongoose';

import { connectToDatabase } from '@/lib/mongodb';
import { getRedisClient } from '@/lib/redis';

const CACHE_KEY_PREFIX = 'pyqs:info:';
const CACHE_TTL_SECONDS = 60 * 60;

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

type PyqInfo = z.infer<typeof pyqInfoSchema>;

async function findPyqInfoFromDb(slug: string): Promise<PyqInfo | null> {
  await connectToDatabase();

  const db = mongoose.connection.db;

  if (!db) {
    throw new Error('Database connection is unavailable');
  }

  const raw = await db.collection('pyq_infos').findOne({ 'metaData.slug': slug });
  if (!raw) return null;

  const parsed = pyqInfoSchema.safeParse(raw);
  if (!parsed.success) {
    console.error('Invalid DB payload for /api/v1/pyqs/info/[slug]', parsed.error);
    return null;
  }

  return parsed.data;
}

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

    if (cachedValue) {
      const parsedCachedJson = JSON.parse(cachedValue);
      const parsedData = pyqInfoSchema.safeParse(parsedCachedJson);

      if (parsedData.success) {
        return NextResponse.json(
          { success: true, message: 'PYQ info fetched successfully', data: parsedData.data },
          { status: 200 }
        );
      }

      console.error('Invalid Redis payload for /api/v1/pyqs/info/[slug]', parsedData.error);
      await redis.del(cacheKey);
    }

    const dbData = await findPyqInfoFromDb(slug);
    if (!dbData) {
      return NextResponse.json(
        { success: false, message: 'PYQ info not found' },
        { status: 404 }
      );
    }

    await redis.set(cacheKey, JSON.stringify(dbData), { EX: CACHE_TTL_SECONDS });

    return NextResponse.json(
      { success: true, message: 'PYQ info fetched successfully', data: dbData },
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
