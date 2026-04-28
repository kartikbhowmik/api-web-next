import { z } from 'zod';

import CoursesPageData from '@/components/courses/CoursesPageData';
import { getEnv } from '@/lib/env';

type Category = {
  name: string;
  slug: string;
};

type Course = {
  id: number | string;
  slug: string;
  thumbnail: string;
  category: string;
  name?: string;
  title?: string;
  desc?: string;
  description?: string;
  totalClass?: number;
  classesCount?: number;
  catSlug?: string;
  cat_slug?: string;
  categorySlug?: string;
};

type CourseApiData = {
  courses: Course[];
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

const courseResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    courses: z.array(
      z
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
          catSlug: z.string().min(1).optional(),
          cat_slug: z.string().min(1).optional(),
          categorySlug: z.string().min(1).optional(),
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

async function getCourseCategories(baseUrl: string): Promise<Category[]> {
  const response = await fetch(`${baseUrl}/api/v1/courses/categories`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch course categories. Status: ${response.status}`);
  }

  const responseData = categoriesResponseSchema.parse(await response.json());

  if (!responseData.success) {
    throw new Error('Course categories API returned unsuccessful response.');
  }

  return responseData.data;
}

async function getCourses(baseUrl: string, categorySlug: string, pageNumber: number): Promise<CourseApiData> {
  const response = await fetch(`${baseUrl}/api/v1/courses/${categorySlug}/${pageNumber}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch courses. Status: ${response.status}`);
  }

  const responseData = courseResponseSchema.parse(await response.json());

  if (!responseData.success) {
    throw new Error('Courses API returned unsuccessful response.');
  }

  return responseData.data;
}

export function getCoursesPath(category: string, page: number) {
  const safePage = Math.max(1, page);

  if (category === 'all' && safePage === 1) {
    return '/courses';
  }

  if (safePage === 1) {
    return `/courses/${category}`;
  }

  return `/courses/${category}/${safePage}`;
}

export default async function CoursesPageContent({ requestedCategory, requestedPage }: { requestedCategory?: string; requestedPage?: number }) {
  const { BASE_URL } = getEnv();

  const safePage = Number.isFinite(requestedPage) ? Number.parseInt(String(requestedPage), 10) : 1;
  const normalizedRequestedPage = Number.isNaN(safePage) || safePage < 1 ? 1 : safePage;

  let categories: Category[] = [];
  let courseData: CourseApiData = {
    courses: [],
    pagination: {
      totalCount: 0,
      totalPage: 1,
      currentPage: 1,
    },
  };

  try {
    categories = await getCourseCategories(BASE_URL);

    const fallbackCategory = categories.find((category) => category.slug === 'all')?.slug ?? categories[0]?.slug ?? 'all';
    const selectedCategory = categories.some((category) => category.slug === requestedCategory)
      ? requestedCategory!
      : fallbackCategory;

    courseData = await getCourses(BASE_URL, selectedCategory, normalizedRequestedPage);

    return (
      <CoursesPageData
        categories={categories}
        courses={courseData.courses}
        pagination={courseData.pagination}
        selectedCategory={selectedCategory}
        currentPage={normalizedRequestedPage}
      />
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unable to load course data.';

    return (
      <CoursesPageData
        categories={categories}
        courses={courseData.courses}
        pagination={courseData.pagination}
        selectedCategory={requestedCategory ?? 'all'}
        currentPage={normalizedRequestedPage}
        errorMessage={errorMessage}
      />
    );
  }
}
