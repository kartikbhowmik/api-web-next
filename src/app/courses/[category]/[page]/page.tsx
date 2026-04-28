import CoursesPageContent from '../../courses-page-content';

interface PageProps {
  params: Promise<{ category: string; page: string }>;
}

export default async function CoursesCategoryPageNumberPage({ params }: PageProps) {
  const { category, page } = await params;
  const parsedPage = Number.parseInt(page, 10);
  const requestedPage = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

  return <CoursesPageContent requestedCategory={category.toLowerCase()} requestedPage={requestedPage} />;
}
