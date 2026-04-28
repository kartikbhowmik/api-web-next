import CoursesPageContent from '../courses-page-content';

interface PageProps {
  params: Promise<{ category: string }>;
}

export default async function CoursesCategoryPage({ params }: PageProps) {
  const { category } = await params;

  return <CoursesPageContent requestedCategory={category.toLowerCase()} requestedPage={1} />;
}
