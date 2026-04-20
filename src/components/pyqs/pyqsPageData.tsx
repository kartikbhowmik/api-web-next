import SmartNavLink from '@/components/loading/SmartNavLink';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa6';

type Category = {
  name: string;
  slug: string;
};

type PyqSet = {
  id: number | string;
  icon: string;
  name: string;
  description: string;
  slug: string;
};

type Pagination = {
  totalCount: number;
  totalPage: number;
  currentPage: number;
};

type PYQsPageDataProps = {
  categories: Category[];
  pyqSets: PyqSet[];
  pagination: Pagination;
  selectedCategory: string;
  currentPage: number;
  errorMessage?: string | null;
};

function getPyqsPath(category: string, page: number) {
  const safePage = Math.max(1, page);

  if (category === 'all' && safePage === 1) {
    return '/pyqs';
  }

  if (safePage === 1) {
    return `/pyqs/${category}`;
  }

  return `/pyqs/${category}/${safePage}`;
}

export default function PYQsPageData({
  categories,
  pyqSets,
  pagination,
  selectedCategory,
  currentPage,
  errorMessage,
}: PYQsPageDataProps) {
  const totalPages = Math.max(1, pagination.totalPage);
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {errorMessage && (
        <div className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700" role="alert" aria-live="polite">
          {errorMessage}
        </div>
      )}

      <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-8">
        {categories.map((category) => (
          <SmartNavLink
            key={category.slug}
            href={getPyqsPath(category.slug, 1)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition duration-300 ${
              selectedCategory === category.slug
                ? 'bg-orange-500 text-white shadow-md'
                : 'bg-orange-100 text-orange-700 border border-orange-200 hover:bg-orange-500 hover:text-white'
            }`}
          >
            {category.name}
          </SmartNavLink>
        ))}
      </div>

      <div className="mb-4 text-sm text-gray-500">Total PYQ Sets: {pagination.totalCount}</div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {pyqSets.length > 0 ? (
          pyqSets.map((exam) => (
            <div key={exam.id} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-8 text-center border border-gray-50">
              <div className="w-16 h-16 mx-auto mb-5 flex items-center justify-center rounded-full bg-orange-100 text-orange-500 text-3xl">
                {exam.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">{exam.name}</h3>
              <p className="text-gray-600 mb-6">{exam.description}</p>
              <SmartNavLink href="/pyq-set-info" className="inline-block px-6 py-2 rounded-lg bg-orange-500 text-white font-medium hover:bg-orange-600 transition">
                View PYQs
              </SmartNavLink>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-gray-400">No PYQ sets available for this selection.</div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-12 flex flex-wrap items-center justify-center md:justify-end gap-2">
          <SmartNavLink
            href={getPyqsPath(selectedCategory, Math.max(1, safeCurrentPage - 1))}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${
              safeCurrentPage === 1 ? 'pointer-events-none opacity-50' : ''
            }`}
            aria-disabled={safeCurrentPage === 1}
            tabIndex={safeCurrentPage === 1 ? -1 : undefined}
          >
            <FaArrowLeft />
          </SmartNavLink>

          {pageNumbers.map((num) => (
            <SmartNavLink
              key={num}
              href={getPyqsPath(selectedCategory, num)}
              className={`w-8 h-8 rounded font-bold transition flex items-center justify-center ${
                safeCurrentPage === num
                  ? 'bg-orange-400 text-white'
                  : 'bg-orange-200 text-orange-600 hover:bg-orange-400 hover:text-white'
              }`}
              aria-current={safeCurrentPage === num ? 'page' : undefined}
            >
              {num}
            </SmartNavLink>
          ))}

          <SmartNavLink
            href={getPyqsPath(selectedCategory, Math.min(totalPages, safeCurrentPage + 1))}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${
              safeCurrentPage === totalPages ? 'pointer-events-none opacity-50' : ''
            }`}
            aria-disabled={safeCurrentPage === totalPages}
            tabIndex={safeCurrentPage === totalPages ? -1 : undefined}
          >
            <FaArrowRight />
          </SmartNavLink>
        </div>
      )}
    </div>
  );
}
