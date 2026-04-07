import Link from 'next/link';
import { FaArrowLeft, FaArrowRight, FaRegClock, FaTag } from "react-icons/fa6";

const categories = ["All", "Recruitments", "Admit Cards", "Answer Keys", "Results", "Tips & Tricks"];

const allBlogs = categories.filter(c => c !== "All").flatMap((cat) =>
  Array.from({ length: 15 }, (_, i) => ({
    id: `${cat}-${i}`,
    title: `${cat}: Important Updates & Exam Guide (Part ${i + 1})`,
    date: "12 Dec 2025",
    category: cat,
    slug: `blog-${cat}-${i}`,
    description: `Stay ahead with the latest ${cat} notifications and expert analysis to boost your preparation.`
  }))
);

const ITEMS_PER_PAGE = 9;

export default function BlogsPageData({ category, page }: { category: string, page: number }) {
  
  const filteredBlogs = category === "All" 
    ? allBlogs 
    : allBlogs.filter(b => b.category === category);

  const totalPages = Math.ceil(filteredBlogs.length / ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const currentBlogs = filteredBlogs.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Top Category Filter Links */}
      <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-8">
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/blogs?cat=${cat}&page=1`}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition duration-300 ${
              category === cat 
              ? "bg-orange-500 text-white shadow-md" 
              : "bg-orange-100 text-orange-700 border border-orange-200 hover:bg-orange-500 hover:text-white"
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {currentBlogs.map((blog) => (
          <div key={blog.id} className="bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center text-sm text-gray-500">
                <FaRegClock className="mr-1 text-orange-500" /> {blog.date}
              </div>
              
              {/* Category Badge as a Link */}
              <Link
                href={`/blogs?cat=${blog.category}&page=1`}
                className="flex items-center text-[10px] uppercase font-bold bg-orange-100 text-orange-600 px-3 py-1 rounded-full hover:bg-orange-500 hover:text-white transition duration-200"
              >
                <FaTag className="mr-1 text-[8px]" /> {blog.category}
              </Link>
            </div>

            <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">{blog.title}</h3>
            <p className="text-gray-600 text-sm mb-4 line-clamp-3">{blog.description}</p>
            
            <Link href={`/blog/${blog.slug}`} className="mt-auto inline-flex items-center text-orange-500 font-medium hover:text-orange-600 group">
              Read More <FaArrowRight className="ml-1 text-xs transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        ))}
      </div>

      {/* Pagination Links */}
      {totalPages > 1 && (
        <div className="mt-12 flex flex-wrap items-center justify-center md:justify-end gap-2">
          <Link 
            href={`/blogs?cat=${category}&page=${Math.max(1, page - 1)}`}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${page <= 1 && 'pointer-events-none opacity-50'}`}
          >
            <FaArrowLeft />
          </Link>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <Link 
              key={num}
              href={`/blogs?cat=${category}&page=${num}`}
              className={`w-8 h-8 rounded font-bold transition flex items-center justify-center ${page === num ? "bg-orange-400 text-white" : "bg-orange-200 text-orange-600 hover:bg-orange-400 hover:text-white"}`}
            >
              {num}
            </Link>
          ))}
          <Link 
            href={`/blogs?cat=${category}&page=${Math.min(totalPages, page + 1)}`}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${page >= totalPages && 'pointer-events-none opacity-50'}`}
          >
            <FaArrowRight />
          </Link>
        </div>
      )}
    </div>
  );
}