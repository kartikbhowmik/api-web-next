import type { Metadata } from 'next';
import { z } from 'zod';

import PYQsPageData from '@/components/pyqs/pyqsPageData';
import { getEnv } from '@/lib/env';

export const metadata: Metadata = {
  title: 'PYQs',
  description: 'Download and practice Previous Year Questions for competitive exams.',
};

interface PageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

type Category = {
  name: string;
  slug: string;
};

type PyqSet = {
  id: number | string;
  icon: string;
  name: string;
  description: string;
  slug: string;
};

type PyqApiData = {
  pyqSets: PyqSet[];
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

const pyqResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    pyqSets: z.array(
      z.object({
        id: z.union([z.number(), z.string()]),
        icon: z.string(),
        name: z.string(),
        description: z.string(),
        slug: z.string(),
      })
    ),
    pagination: z.object({
      totalCount: z.number().int().nonnegative(),
      totalPage: z.number().int().positive(),
      currentPage: z.number().int().positive(),
    }),
  }),
});

async function getPyqCategories(baseUrl: string): Promise<Category[]> {
  const response = await fetch(`${baseUrl}/api/v1/pyqs/categories`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch PYQ categories. Status: ${response.status}`);
  }

  const responseData = categoriesResponseSchema.parse(await response.json());

  if (!responseData.success) {
    throw new Error('PYQ categories API returned unsuccessful response.');
  }

  return responseData.data;
}

async function getPyqs(baseUrl: string, categorySlug: string, pageNumber: number): Promise<PyqApiData> {
  const response = await fetch(`${baseUrl}/api/v1/pyqs/${categorySlug}/${pageNumber}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch PYQ sets. Status: ${response.status}`);
  }

  const responseData = pyqResponseSchema.parse(await response.json());

  if (!responseData.success) {
    throw new Error('PYQ sets API returned unsuccessful response.');
  }

  return responseData.data;
}

export default async function PyqsPage({ searchParams }: PageProps) {
  const { BASE_URL } = getEnv();
  const params = await searchParams;

  const safePage = Number.parseInt(params.page ?? '1', 10);
  const requestedPage = Number.isNaN(safePage) || safePage < 1 ? 1 : safePage;

  let categories: Category[] = [];
  let pyqData: PyqApiData = {
    pyqSets: [],
    pagination: {
      totalCount: 0,
      totalPage: 1,
      currentPage: 1,
    },
  };
  let errorMessage: string | null = null;

  try {
    categories = await getPyqCategories(BASE_URL);

    const fallbackCategory = categories.find((category) => category.slug === 'all')?.slug ?? categories[0]?.slug ?? 'all';
    const selectedCategory = categories.some((category) => category.slug === params.category) ? params.category! : fallbackCategory;

    pyqData = await getPyqs(BASE_URL, selectedCategory, requestedPage);

    return (
      <PYQsPageData
        categories={categories}
        pyqSets={pyqData.pyqSets}
        pagination={pyqData.pagination}
        selectedCategory={selectedCategory}
        currentPage={requestedPage}
      />
    );
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : 'Unable to load PYQ data.';

    return (
      <PYQsPageData
        categories={categories}
        pyqSets={pyqData.pyqSets}
        pagination={pyqData.pagination}
        selectedCategory={params.category ?? 'all'}
        currentPage={requestedPage}
        errorMessage={errorMessage}
      />
    );
  }
}
