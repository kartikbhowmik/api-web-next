import type { Metadata } from 'next';
import { z } from 'zod';

import BlogDetailPageData, { type BlogDetail } from '@/components/blogs/BlogDetailPageData';
import { getEnv } from '@/lib/env';

const blogResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: z
    .object({
      id: z.union([z.number(), z.string()]),
      title: z.string().min(1),
      slug: z.string().min(1),
      date: z.string().min(1).optional(),
      category: z.string().min(1).optional(),
      cat_slug: z.string().min(1).optional(),
      excerpt: z.string().min(1).optional(),
      description: z.string().min(1).optional(),
      author: z.string().min(1).optional(),
      authorAvatar: z.string().min(1).optional(),
      thumbnailUrl: z.string().min(1).optional(),
      videoUrl: z.string().min(1).optional(),
      readTime: z.string().min(1).optional(),
      likes: z.number().int().nonnegative().optional(),
      commentsCount: z.number().int().nonnegative().optional(),
      bookmarksCount: z.number().int().nonnegative().optional(),
      tags: z.array(z.string().min(1)).optional(),
      sections: z
        .array(
          z.object({
            id: z.string().min(1).optional(),
            title: z.string().min(1).optional(),
            body: z.array(z.string().min(1)).optional(),
            bullets: z.array(z.string().min(1)).optional(),
            table: z
              .object({
                title: z.string().min(1).optional(),
                rows: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })),
              })
              .optional(),
            links: z.array(z.object({ label: z.string().min(1), href: z.string().min(1) })).optional(),
          })
        )
        .optional(),
      importantLinks: z.array(z.object({ label: z.string().min(1), href: z.string().min(1) })).optional(),
      previous: z.object({ title: z.string().min(1), slug: z.string().min(1) }).optional(),
      next: z.object({ title: z.string().min(1), slug: z.string().min(1) }).optional(),
      relatedBlogs: z.array(z.object({ title: z.string().min(1), slug: z.string().min(1) })).optional(),
      comments: z
        .array(
          z.object({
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
          })
        )
        .optional(),
    })
    .passthrough()
    .optional(),
});

type BlogPageProps = {
  params: Promise<{ slug: string }>;
};

async function getBlog(slug: string): Promise<{ blog: BlogDetail | null; errorMessage: string | null }> {
  try {
    const { BASE_URL } = getEnv();
    const response = await fetch(`${BASE_URL}/api/v1/blogs/${slug}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    const responseData = blogResponseSchema.parse(await response.json());

    if (!response.ok || !responseData.success || !responseData.data) {
      return { blog: null, errorMessage: responseData.message ?? 'Unable to load this blog.' };
    }

    return { blog: responseData.data as BlogDetail, errorMessage: null };
  } catch (error) {
    return {
      blog: null,
      errorMessage: error instanceof Error ? error.message : 'Unable to load this blog.',
    };
  }
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { blog } = await getBlog(slug);

  if (!blog) {
    return {
      title: 'Blog',
      description: 'Read education updates, recruitment news, and exam tips on Solved PYQs.',
    };
  }

  return {
    title: blog.title,
    description: blog.excerpt ?? blog.description ?? `Read ${blog.title} on Solved PYQs.`,
  };
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const { blog, errorMessage } = await getBlog(slug);

  return <BlogDetailPageData blog={blog} errorMessage={errorMessage} />;
}
