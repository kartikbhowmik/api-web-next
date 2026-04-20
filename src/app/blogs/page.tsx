import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import BlogsPageContent, { getBlogsPath } from './blogs-page-content';

export const metadata: Metadata = {
  title: 'Blogs',
  description: 'Read the latest educational blogs, recruitments, and exam tips.',
};

interface PageProps {
  searchParams: Promise<{ category?: string; page?: string; cat?: string }>;
}

export default async function BlogsPage({ searchParams }: PageProps) {
  const params = await searchParams;

  if (params.category || params.page || params.cat) {
    const requestedCategory = params.category ?? params.cat ?? 'all';
    const parsedPage = Number.parseInt(params.page ?? '1', 10);
    const requestedPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

    redirect(getBlogsPath(requestedCategory.toLowerCase(), requestedPage));
  }

  return <BlogsPageContent requestedCategory="all" requestedPage={1} />;
}
