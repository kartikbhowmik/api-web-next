import { Suspense } from "react";
import CoursesAdminClient, { type CourseAdminTab } from "./CoursesAdminClient";

type CoursesAdminPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

const tabs: CourseAdminTab[] = ["courses", "classes", "categories"];

export default async function CoursesAdminPage({ searchParams }: CoursesAdminPageProps) {
  const params = await searchParams;
  const initialTab = tabs.includes(params.tab as CourseAdminTab) ? (params.tab as CourseAdminTab) : "courses";

  return (
    <Suspense fallback={<div className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500 shadow-sm">Loading courses dashboard...</div>}>
      <CoursesAdminClient initialTab={initialTab} />
    </Suspense>
  );
}
