import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import CoursesPageContent, { getCoursesPath } from './courses-page-content';

export const metadata: Metadata = {
  title: 'Courses',
  description: 'Browse exam-focused courses with category filtering and pagination.',
};

interface PageProps {
  searchParams: Promise<{ category?: string; page?: string; cat?: string }>;
}

export default async function CoursesPage({ searchParams }: PageProps) {
  const params = await searchParams;

  if (params.category || params.page || params.cat) {
    const requestedCategory = params.category ?? params.cat ?? 'all';
    const parsedPage = Number.parseInt(params.page ?? '1', 10);
    const requestedPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

    redirect(getCoursesPath(requestedCategory.toLowerCase(), requestedPage));
  }

  return <CoursesPageContent requestedCategory="all" requestedPage={1} />;
}
