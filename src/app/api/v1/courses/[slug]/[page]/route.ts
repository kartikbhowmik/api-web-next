import { z } from 'zod';
import { NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const routeParamsSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  page: z.coerce.number().int().positive(),
});

const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
});

const courseSchema = z
  .object({
    id: z.union([z.number(), z.string()]),
    slug: z.string().min(1),
    thumbnail: z.string().min(1),
    category: z.string().min(1),
    name: z.string().min(1).optional(),
    title: z.string().min(1).optional(),
    desc: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    totalClass: z.number().int().nonnegative().optional(),
    classesCount: z.number().int().nonnegative().optional(),
    catSlug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
    cat_slug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
    categorySlug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
  })
  .refine((course) => Boolean(course.name || course.title), {
    message: 'Course item must include either name or title',
  })
  .refine((course) => Boolean(course.desc || course.description), {
    message: 'Course item must include either desc or description',
  })
  .refine((course) => typeof course.totalClass === 'number' || typeof course.classesCount === 'number', {
    message: 'Course item must include either totalClass or classesCount',
  })
  .refine((course) => Boolean(course.catSlug || course.cat_slug || course.categorySlug), {
    message: 'Course item must include category slug',
  });

const courseListSchema = z.object({
  courses: z.array(courseSchema),
  pagination: z.object({
    totalCount: z.number().int().nonnegative(),
    totalPage: z.number().int().positive(),
    currentPage: z.number().int().positive(),
  }),
});

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; page: string }> }) {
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

    const { slug: categorySlug, page } = parsedParams.data;

    const categoriesValue = await redis.get('courses:categories');
    if (!categoriesValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'Courses categories are currently unavailable',
        },
        { status: 503 }
      );
    }

    const categories = z.array(categorySchema).parse(JSON.parse(categoriesValue));
    const allowedCategories = new Set(categories.map((category) => category.slug));

    if (!allowedCategories.has(categorySlug)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid category',
        },
        { status: 400 }
      );
    }

    const cacheKey = `courses:category:${categorySlug}:page:${page}`;
    const cachedValue = await redis.get(cacheKey);

    if (!cachedValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'Courses not found for this category and page',
        },
        { status: 404 }
      );
    }

    const parsedValue = courseListSchema.parse(JSON.parse(cachedValue));

    return NextResponse.json(
      {
        success: true,
        message: 'Courses fetched successfully',
        data: parsedValue,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/courses/[slug]/[page] failed', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch Courses at the moment',
      },
      { status: 500 }
    );
  }
}
