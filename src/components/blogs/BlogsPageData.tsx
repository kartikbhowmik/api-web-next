import SmartNavLink from '@/components/loading/SmartNavLink';
import { FaArrowLeft, FaArrowRight, FaRegClock, FaTag } from 'react-icons/fa6';

type Category = {
  name: string;
  slug: string;
};

type Blog = {
  id: number | string;
  title: string;
  slug: string;
  date?: string;
  category?: string;
  cat_slug?: string;
  excerpt?: string;
  description?: string;
};

type Pagination = {
  totalCount: number;
  totalPage: number;
  currentPage: number;
};

type BlogsPageDataProps = {
  categories: Category[];
  blogs: Blog[];
  pagination: Pagination;
  selectedCategory: string;
  currentPage: number;
  errorMessage?: string | null;
};

function getBlogsPath(category: string, page: number) {
  const safePage = Math.max(1, page);

  if (category === 'all' && safePage === 1) {
    return '/blogs';
  }

  if (safePage === 1) {
    return `/blogs/${category}`;
  }

  return `/blogs/${category}/${safePage}`;
}

export default function BlogsPageData({
  categories,
  blogs,
  pagination,
  selectedCategory,
  currentPage,
  errorMessage,
}: BlogsPageDataProps) {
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
            href={getBlogsPath(category.slug, 1)}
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

      <div className="mb-4 text-sm text-gray-500">Total Blogs: {pagination.totalCount}</div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {blogs.length > 0 ? (
          blogs.map((blog) => (
            <div key={blog.id} className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden p-6 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center text-sm text-gray-500">
                  <FaRegClock className="mr-1 text-orange-500" /> {blog.date ?? 'Date unavailable'}
                </div>

                {blog.cat_slug && blog.category && (
                  <SmartNavLink
                    href={getBlogsPath(blog.cat_slug, 1)}
                    className="flex items-center text-[10px] uppercase font-bold bg-orange-100 text-orange-600 px-3 py-1 rounded-full hover:bg-orange-500 hover:text-white transition duration-200"
                  >
                    <FaTag className="mr-1 text-[8px]" /> {blog.category}
                  </SmartNavLink>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">{blog.title}</h3>
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{blog.excerpt ?? blog.description ?? 'No summary available.'}</p>

              <SmartNavLink href={`/blog/${blog.slug}`} className="mt-auto inline-flex items-center text-orange-500 font-medium hover:text-orange-600 group">
                Read More <FaArrowRight className="ml-1 text-xs transition-transform group-hover:translate-x-1" />
              </SmartNavLink>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-gray-400">No blogs available for this selection.</div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-12 flex flex-wrap items-center justify-center md:justify-end gap-2">
          <SmartNavLink
            href={getBlogsPath(selectedCategory, Math.max(1, safeCurrentPage - 1))}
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
              href={getBlogsPath(selectedCategory, num)}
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
            href={getBlogsPath(selectedCategory, Math.min(totalPages, safeCurrentPage + 1))}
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
