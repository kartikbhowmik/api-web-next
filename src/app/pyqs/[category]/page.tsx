import PyqsPageContent from '../pyqs-page-content';

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function PyqsCategoryPage({ params }: PageProps) {
  const { category } = await params;

  return <PyqsPageContent requestedCategory={category} requestedPage={1} />;
}
