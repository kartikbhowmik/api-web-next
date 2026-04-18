import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import PyqsPageContent, { getPyqsPath } from './pyqs-page-content';

export const metadata: Metadata = {
  title: 'PYQs',
  description: 'Download and practice Previous Year Questions for competitive exams.',
};

interface PageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export default async function PyqsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  if (params.category || params.page) {
    const requestedCategory = params.category ?? 'all';
    const parsedPage = Number.parseInt(params.page ?? '1', 10);
    const requestedPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

    redirect(getPyqsPath(requestedCategory, requestedPage));
  }

  return <PyqsPageContent requestedCategory="all" requestedPage={1} />;
}
