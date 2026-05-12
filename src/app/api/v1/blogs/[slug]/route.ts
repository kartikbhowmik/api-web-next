import { z } from 'zod';
import { NextResponse } from 'next/server';

import { getEnv } from '@/lib/env';
import { getRedisClient } from '@/lib/redis';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const routeParamsSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
});

const linkSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
});

const tableSchema = z.object({
  title: z.string().min(1).optional(),
  rows: z.array(
    z.object({
      label: z.string().min(1),
      value: z.string().min(1),
    })
  ),
});

const sectionSchema = z.object({
  id: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  body: z.array(z.string().min(1)).optional(),
  bullets: z.array(z.string().min(1)).optional(),
  table: tableSchema.optional(),
  links: z.array(linkSchema).optional(),
});

const adjacentBlogSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
});

const commentSchema = z.object({
  id: z.union([z.string(), z.number()]),
  author: z.string().min(1),
  message: z.string().min(1),
  date: z.string().min(1).optional(),
  likes: z.number().int().nonnegative().optional(),
  replies: z
    .array(
      z.object({
        id: z.union([z.string(), z.number()]),
        author: z.string().min(1),
        message: z.string().min(1),
        date: z.string().min(1).optional(),
      })
    )
    .optional(),
});

const blogListItemSchema = z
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

const blogDetailSchema = blogListItemSchema.extend({
  author: z.string().min(1).optional(),
  authorAvatar: z.string().min(1).optional(),
  thumbnailUrl: z.string().min(1).optional(),
  videoUrl: z.string().min(1).optional(),
  readTime: z.string().min(1).optional(),
  likes: z.number().int().nonnegative().optional(),
  commentsCount: z.number().int().nonnegative().optional(),
  bookmarksCount: z.number().int().nonnegative().optional(),
  tags: z.array(z.string().min(1)).optional(),
  sections: z.array(sectionSchema).optional(),
  importantLinks: z.array(linkSchema).optional(),
  previous: adjacentBlogSchema.optional(),
  next: adjacentBlogSchema.optional(),
  relatedBlogs: z.array(adjacentBlogSchema).optional(),
  comments: z.array(commentSchema).optional(),
});

type BlogListItem = z.infer<typeof blogListItemSchema>;
type BlogDetail = z.infer<typeof blogDetailSchema>;

const blogListSchema = z.object({
  blogs: z.array(blogListItemSchema),
  pagination: z.object({
    totalCount: z.number().int().nonnegative(),
    totalPage: z.number().int().positive(),
    currentPage: z.number().int().positive(),
  }),
});

async function getJsonFromRedis(redis: Awaited<ReturnType<typeof getRedisClient>>, key: string) {
  const cachedValue = await redis.get(key);

  if (!cachedValue) {
    return null;
  }

  return JSON.parse(cachedValue) as unknown;
}

function createFallbackDetail(blog: BlogListItem, adjacentBlogs: BlogListItem[]): BlogDetail {
  const summary = blog.excerpt ?? blog.description ?? `${blog.title} details, updates, eligibility, important dates, and useful links.`;
  const category = blog.category ?? 'Blogs';

  return {
    ...blog,
    author: 'Solved PYQs Team',
    readTime: '4 min read',
    likes: 0,
    commentsCount: 0,
    bookmarksCount: 0,
    tags: [category, ...blog.title.split(' ').filter((word) => word.length > 3).slice(0, 3)],
    sections: [
      {
        id: 'overview',
        title: `${blog.title} - Overview`,
        body: [summary],
        table: {
          rows: [
            { label: 'Title', value: blog.title },
            { label: 'Category', value: category },
            { label: 'Published Date', value: blog.date ?? 'Update soon' },
            { label: 'Source', value: 'Solved PYQs' },
          ],
        },
      },
      {
        id: 'important-details',
        title: 'Important Details',
        body: [
          'Use this page as a quick reference for the most important information related to this update.',
          'Always verify final dates, notices, and application instructions from the official notification before taking action.',
        ],
        bullets: ['Check the latest notification carefully.', 'Keep required documents ready.', 'Bookmark this page for future updates.'],
      },
      {
        id: 'important-links',
        title: 'Important Links & Notice',
        links: [{ label: 'Visit official website', href: '#' }],
      },
    ],
    previous: adjacentBlogs[0] ? { title: adjacentBlogs[0].title, slug: adjacentBlogs[0].slug } : undefined,
    next: adjacentBlogs[1] ? { title: adjacentBlogs[1].title, slug: adjacentBlogs[1].slug } : undefined,
    relatedBlogs: adjacentBlogs.slice(0, 4).map((item) => ({ title: item.title, slug: item.slug })),
    comments: [],
  };
}

async function findBlogInLists(redis: Awaited<ReturnType<typeof getRedisClient>>, slug: string) {
  const firstPageJson = await getJsonFromRedis(redis, 'blogs:category:all:page:1');
  if (!firstPageJson) {
    return null;
  }

  const firstPage = blogListSchema.parse(firstPageJson);
  const allBlogs = [...firstPage.blogs];
  const totalPages = firstPage.pagination.totalPage;

  for (let page = 2; page <= totalPages; page += 1) {
    const pageJson = await getJsonFromRedis(redis, `blogs:category:all:page:${page}`);
    if (!pageJson) {
      continue;
    }

    allBlogs.push(...blogListSchema.parse(pageJson).blogs);
  }

  const blogIndex = allBlogs.findIndex((blog) => blog.slug === slug);

  if (blogIndex === -1) {
    return null;
  }

  return createFallbackDetail(
    allBlogs[blogIndex],
    [allBlogs[blogIndex + 1], allBlogs[blogIndex - 1], ...allBlogs.filter((blog) => blog.slug !== slug && blog.cat_slug === allBlogs[blogIndex].cat_slug)].filter(
      Boolean
    ) as BlogListItem[]
  );
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    getEnv();
    const parsedParams = routeParamsSchema.safeParse(await params);

    if (!parsedParams.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid blog slug',
        },
        { status: 400 }
      );
    }

    const { slug } = parsedParams.data;
    const redis = await getRedisClient();
    const detailKeys = [`blogs:detail:${slug}`, `blog:${slug}`, `blogs:${slug}`];

    for (const key of detailKeys) {
      const detailJson = await getJsonFromRedis(redis, key);
      if (detailJson) {
        const parsedDetail = blogDetailSchema.parse(detailJson);

        return NextResponse.json(
          {
            success: true,
            message: 'Blog fetched successfully',
            data: parsedDetail,
          },
          { status: 200 }
        );
      }
    }

    const fallbackDetail = await findBlogInLists(redis, slug);

    if (!fallbackDetail) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blog not found',
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Blog fetched successfully',
        data: blogDetailSchema.parse(fallbackDetail),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/v1/blogs/[slug] failed', error);

    return NextResponse.json(
      {
        success: false,
        message: 'Unable to fetch Blog at the moment',
      },
      { status: 500 }
    );
  }
}
