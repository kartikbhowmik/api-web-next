import { z } from 'zod';
import { NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const routeParamsSchema = z.object({
  catname: z.string().min(1).regex(/^[a-z0-9-]+$/),
  page: z.coerce.number().int().positive(),
});

const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
});

const pyqSetSchema = z.object({
  id: z.union([z.number(), z.string()]),
  icon: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  slug: z.string().min(1),
});

const pyqListSchema = z.object({
  pyqSets: z.array(pyqSetSchema),
  pagination: z.object({
    totalCount: z.number().int().nonnegative(),
    totalPage: z.number().int().positive(),
    currentPage: z.number().int().positive(),
  }),
});

export async function GET(_request: Request, { params }: { params: Promise<{ catname: string; page: string }> }) {
  try {
    getEnv();
    const redis = await getRedisClient();

    const parsedParams = routeParamsSchema.safeParse(await params);
    if (!parsedParams.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid category or page parameter',
        },
        { status: 400 }
      );
    }

    const { catname, page } = parsedParams.data;

    const categoriesValue = await redis.get('pyqs:categories');
    if (!categoriesValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'PYQs categories are currently unavailable',
        },
        { status: 503 }
      );
    }

    const categories = z.array(categorySchema).parse(JSON.parse(categoriesValue));
    const allowedCategories = new Set(categories.map((category) => category.slug));

    if (!allowedCategories.has(catname)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid category',
        },
        { status: 400 }
      );
    }

    const cacheKey = `pyqs:category:${catname}:page:${page}`;
    const cachedValue = await redis.get(cacheKey);

    if (!cachedValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'PYQ sets not found for this category and page',
        },
        { status: 404 }
      );
    }

    const parsedValue = pyqListSchema.parse(JSON.parse(cachedValue));

    return NextResponse.json(
      {
        success: true,
        message: 'PYQ sets fetched successfully',
        data: parsedValue,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/pyqs/[catname]/[page] failed', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch PYQ sets at the moment',
      },
      { status: 500 }
    );
  }
}
