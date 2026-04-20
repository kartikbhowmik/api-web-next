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

const blogSchema = z
  .object({
    id: z.union([z.number(), z.string()]),
    title: z.string().min(1),
    slug: z.string().min(1),
    date: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    cat_slug: z.string().min(1).optional(),
    excerpt: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
  })
  .passthrough();

const blogListSchema = z.object({
  blogs: z.array(blogSchema),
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

    const categoriesValue = await redis.get('blogs:categories');
    if (!categoriesValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blogs categories are currently unavailable',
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

    const cacheKey = `blogs:category:${catname}:page:${page}`;
    const cachedValue = await redis.get(cacheKey);

    if (!cachedValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blogs not found for this category and page',
        },
        { status: 404 }
      );
    }

    const parsedValue = blogListSchema.parse(JSON.parse(cachedValue));

    return NextResponse.json(
      {
        success: true,
        message: 'Blogs fetched successfully',
        data: parsedValue,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/blogs/[catname]/[page] failed', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch Blogs at the moment',
      },
      { status: 500 }
    );
  }
}
