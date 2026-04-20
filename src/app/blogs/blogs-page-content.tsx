import { z } from 'zod';

import BlogsPageData from '@/components/blogs/BlogsPageData';
import { getEnv } from '@/lib/env';

type Category = {
  name: string;
  slug: string;
};

type Blog = {
  id: number | string;
  title: string;
  slug: string;
  date?: string;
  category?: string;
  cat_slug?: string;
  excerpt?: string;
  description?: string;
};

type BlogApiData = {
  blogs: Blog[];
  pagination: {
    totalCount: number;
    totalPage: number;
    currentPage: number;
  };
};

const categoriesResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(
    z.object({
      name: z.string().min(1),
      slug: z.string().min(1),
    })
  ),
});

const blogResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    blogs: z.array(
      z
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
        .passthrough()
    ),
    pagination: z.object({
      totalCount: z.number().int().nonnegative(),
      totalPage: z.number().int().positive(),
      currentPage: z.number().int().positive(),
    }),
  }),
});

async function getBlogCategories(baseUrl: string): Promise<Category[]> {
  const response = await fetch(`${baseUrl}/api/v1/blogs/categories`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch blog categories. Status: ${response.status}`);
  }

  const responseData = categoriesResponseSchema.parse(await response.json());

  if (!responseData.success) {
    throw new Error('Blog categories API returned unsuccessful response.');
  }

  return responseData.data;
}

async function getBlogs(baseUrl: string, categorySlug: string, pageNumber: number): Promise<BlogApiData> {
  const response = await fetch(`${baseUrl}/api/v1/blogs/${categorySlug}/${pageNumber}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch blogs. Status: ${response.status}`);
  }

  const responseData = blogResponseSchema.parse(await response.json());

  if (!responseData.success) {
    throw new Error('Blogs API returned unsuccessful response.');
  }

  return responseData.data;
}

export function getBlogsPath(category: string, page: number) {
  const safePage = Math.max(1, page);

  if (category === 'all' && safePage === 1) {
    return '/blogs';
  }

  if (safePage === 1) {
    return `/blogs/${category}`;
  }

  return `/blogs/${category}/${safePage}`;
}

export default async function BlogsPageContent({
  requestedCategory,
  requestedPage,
}: {
  requestedCategory?: string;
  requestedPage?: number;
}) {
  const { BASE_URL } = getEnv();

  const safePage = Number.isFinite(requestedPage) ? Number.parseInt(String(requestedPage), 10) : 1;
  const normalizedRequestedPage = Number.isNaN(safePage) || safePage < 1 ? 1 : safePage;

  let categories: Category[] = [];
  let blogData: BlogApiData = {
    blogs: [],
    pagination: {
      totalCount: 0,
      totalPage: 1,
      currentPage: 1,
    },
  };

  try {
    categories = await getBlogCategories(BASE_URL);

    const fallbackCategory = categories.find((category) => category.slug === 'all')?.slug ?? categories[0]?.slug ?? 'all';
    const selectedCategory = categories.some((category) => category.slug === requestedCategory)
      ? requestedCategory!
      : fallbackCategory;

    blogData = await getBlogs(BASE_URL, selectedCategory, normalizedRequestedPage);

    return (
      <BlogsPageData
        categories={categories}
        blogs={blogData.blogs}
        pagination={blogData.pagination}
        selectedCategory={selectedCategory}
        currentPage={normalizedRequestedPage}
      />
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unable to load blog data.';

    return (
      <BlogsPageData
        categories={categories}
        blogs={blogData.blogs}
        pagination={blogData.pagination}
        selectedCategory={requestedCategory ?? 'all'}
        currentPage={normalizedRequestedPage}
        errorMessage={errorMessage}
      />
    );
  }
}
