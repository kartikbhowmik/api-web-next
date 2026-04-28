import Link from 'next/link';
import { FaArrowLeft, FaArrowRight, FaBookOpen, FaLayerGroup } from 'react-icons/fa6';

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

type Pagination = {
  totalCount: number;
  totalPage: number;
  currentPage: number;
};

type CoursesPageDataProps = {
  categories: Category[];
  courses: Course[];
  pagination: Pagination;
  selectedCategory: string;
  currentPage: number;
  errorMessage?: string | null;
};

function getCoursesPath(category: string, page: number) {
  const safePage = Math.max(1, page);
  if (category === 'all' && safePage === 1) return '/courses';
  if (safePage === 1) return `/courses/${category}`;
  return `/courses/${category}/${safePage}`;
}

export default function CoursesPageData({ categories, courses, pagination, selectedCategory, currentPage, errorMessage }: CoursesPageDataProps) {
  const totalPages = Math.max(1, pagination.totalPage);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {errorMessage && <div className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">{errorMessage}</div>}

      <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-8">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={getCoursesPath(category.slug, 1)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition duration-300 ${
              selectedCategory === category.slug
                ? 'bg-orange-500 text-white shadow-md'
                : 'bg-orange-100 text-orange-700 border border-orange-200 hover:bg-orange-500 hover:text-white'
            }`}
          >
            {category.name}
          </Link>
        ))}
      </div>

      <div className="mb-4 text-sm text-gray-500">Total Courses: {pagination.totalCount}</div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {courses.length > 0 ? (
          courses.map((course) => {
            const title = course.name ?? course.title ?? 'Untitled Course';
            const summary = course.desc ?? course.description ?? 'No description available.';
            const classesCount = course.totalClass ?? course.classesCount ?? 0;
            const categorySlug = course.catSlug ?? course.cat_slug ?? course.categorySlug ?? selectedCategory;

            return (
              <div key={course.id} className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden flex flex-col">
                <div className="aspect-video bg-gray-100">
                  <img src={course.thumbnail} alt={title} className="w-full h-full object-cover" />
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <Link
                      href={getCoursesPath(categorySlug, 1)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-orange-600 bg-orange-100 px-3 py-1 rounded-full"
                    >
                      <FaLayerGroup className="text-xs" />
                      {course.category}
                    </Link>

                    <div className="text-xs text-gray-500 inline-flex items-center gap-1">
                      <FaBookOpen className="text-[11px]" />
                      {classesCount} classes
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">{title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{summary}</p>

                  <Link href={`/course/${course.slug}`} className="mt-auto inline-flex items-center text-orange-600 font-medium hover:underline">
                    View Course →
                  </Link>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-20 text-center text-gray-400">No courses available for this selection.</div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-12 flex flex-wrap items-center justify-center md:justify-end gap-2">
          <Link
            href={getCoursesPath(selectedCategory, Math.max(1, safeCurrentPage - 1))}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${
              safeCurrentPage === 1 ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            <FaArrowLeft />
          </Link>
          {pageNumbers.map((num) => (
            <Link
              key={num}
              href={getCoursesPath(selectedCategory, num)}
              className={`w-8 h-8 rounded font-bold transition flex items-center justify-center ${
                safeCurrentPage === num ? 'bg-orange-400 text-white' : 'bg-orange-200 text-orange-600 hover:bg-orange-400 hover:text-white'
              }`}
            >
              {num}
            </Link>
          ))}
          <Link
            href={getCoursesPath(selectedCategory, Math.min(totalPages, safeCurrentPage + 1))}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${
              safeCurrentPage === totalPages ? 'pointer-events-none opacity-50' : ''
            }`}
          >
            <FaArrowRight />
          </Link>
        </div>
      )}
    </div>
  );
}
