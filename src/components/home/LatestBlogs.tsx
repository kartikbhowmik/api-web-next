import type { HomeBlog } from '@/lib/home-types';
import Link from 'next/link';
import { HiChevronRight, HiOutlineClock, HiTag } from 'react-icons/hi';

type LatestBlogsProps = {
  data: HomeBlog[];
};

const LatestBlogs = ({ data }: LatestBlogsProps) => {
  const blogs = data;

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
            Our Latest <span className="text-orange-500">Blogs</span>
          </h2>
          <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
            Stay updated with exam strategies, PYQ insights, and preparation
            tips to stay ahead of the competition.
          </p>
        </div>

        {/* Blog Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <div
              key={blog.id}
              className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden p-6 border border-gray-100 flex flex-col"
            >
              {/* Top Info */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center text-sm text-gray-500">
                  <HiOutlineClock className="w-4 h-4 mr-1 text-orange-500" />
                  {blog.date}
                </div>

                <Link
                  href={`/blogs?category=${blog.cat_slug}`}
                  className="flex items-center text-xs font-medium bg-orange-100 text-orange-600 px-3 py-1 rounded-full hover:bg-orange-200 transition"
                >
                  <HiTag className="w-3 h-3 mr-1" />
                  {blog.category}
                </Link>
              </div>

              {/* Content */}
              <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2 hover:text-orange-500 transition-colors">
                <Link href={`/blog/${blog.slug}`}>{blog.title}</Link>
              </h3>

              <p className="text-gray-600 text-sm mb-6 line-clamp-3 leading-relaxed">
                {blog.excerpt}
              </p>

              {/* Read More - Pushed to bottom */}
              <div className="mt-auto">
                <Link
                  href={`/blog/${blog.slug}`}
                  className="inline-flex items-center text-orange-500 font-medium hover:text-orange-600 group"
                >
                  Read More
                  <HiChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LatestBlogs;
