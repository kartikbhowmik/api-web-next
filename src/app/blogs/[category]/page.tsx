import BlogsPageContent from '../blogs-page-content';

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function BlogsCategoryPage({ params }: PageProps) {
  const { category } = await params;

  return <BlogsPageContent requestedCategory={category.toLowerCase()} requestedPage={1} />;
}
