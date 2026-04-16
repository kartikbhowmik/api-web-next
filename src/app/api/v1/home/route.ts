import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

const pyqSchema = z.object({
  id: z.number(),
  icon: z.string(),
  name: z.string(),
  description: z.string(),
  slug: z.string(),
});

const blogSchema = z.object({
  id: z.number(),
  date: z.string(),
  category: z.string(),
  cat_slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  slug: z.string(),
});

const courseSchema = z
  .object({
    id: z.number(),
    title: z.string(),
    category: z.string(),
    classesCount: z.number(),
    description: z.string(),
    thumbnail: z.string(),
    slug: z.string(),
  })
  .and(
    z.union([
      z.object({ cat_slug: z.string() }),
      z.object({ categorySlug: z.string() }),
    ])
  )
  .transform((course) => ({
    id: course.id,
    title: course.title,
    category: course.category,
    categorySlug: 'categorySlug' in course ? course.categorySlug : course.cat_slug,
    classesCount: course.classesCount,
    description: course.description,
    thumbnail: course.thumbnail,
    slug: course.slug,
  }));

const homePayloadSchema = z.object({
  pyqs: z.array(pyqSchema),
  blogs: z.array(blogSchema),
  courses: z.array(courseSchema),
});

export async function GET() {
  try {
    getEnv();
    const redis = await getRedisClient();

    const cachedValue = await redis.get('home:all');

    if (!cachedValue) {
      return NextResponse.json(
        {
          success: false,
          message: 'Home data not found in cache',
        },
        { status: 404 }
      );
    }

    const parsedJson = JSON.parse(cachedValue);
    const parsedCacheValue = homePayloadSchema.parse(parsedJson);

    return NextResponse.json(
      {
        success: true,
        message: 'Home data fetched successfully',
        data: parsedCacheValue,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
