import Link from "next/link";
import { HiOutlineClock, HiTag, HiChevronRight } from "react-icons/hi"; // Using react-icons for cleaner code

const LatestBlogs = () => {
  // Dummy data for 6 blog posts - replace with API fetch later
  const blogs = [
    {
      id: 1,
      date: "12 Dec 2025",
      category: "SSC",
      title: "How to Use Previous Year Questions for SSC GD",
      excerpt: "Learn the smart way to analyze PYQs and boost your SSC GD exam score effectively.",
      slug: "ssc-gd-pyq-guide",
    },
    {
      id: 2,
      date: "10 Dec 2025",
      category: "Strategy",
      title: "SSC CHSL Preparation Strategy Using PYQs",
      excerpt: "Understand patterns, repeated questions, and time management tips for the upcoming exam.",
      slug: "ssc-chsl-strategy",
    },
    {
      id: 3,
      date: "08 Dec 2025",
      category: "English",
      title: "Mastering English Grammar via Previous Papers",
      excerpt: "The most repeated grammar rules found in the last 5 years of competitive exams.",
      slug: "english-grammar-pyqs",
    },
    {
      id: 4,
      date: "05 Dec 2025",
      category: "Maths",
      title: "Quantitative Aptitude: Speed Math Tricks",
      excerpt: "How toppers solve complex math problems in under 30 seconds using smart shortcuts.",
      slug: "maths-speed-tricks",
    },
    {
      id: 5,
      date: "02 Dec 2025",
      category: "Updates",
      title: "Upcoming SSC Exams Calendar 2026",
      excerpt: "Check out the official dates and start your preparation journey early with our tools.",
      slug: "ssc-calendar-2026",
    },
    {
      id: 6,
      date: "28 Nov 2025",
      category: "GS",
      title: "Static GK: Important Topics to Revise",
      excerpt: "A list of high-yield static GK topics that appear frequently in almost every set.",
      slug: "static-gk-topics",
    },
  ];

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
                  href={`/blogs?category=${blog.category.toLowerCase()}`}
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