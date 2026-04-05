import Link from "next/link";
import Image from "next/image";

const BookmarkedCourses = () => {
  const courses = [
    {
      id: 1,
      title: "SSC GD Complete Course",
      category: "SSC GD",
      categorySlug: "ssc-gd", // Added for linking
      thumbnail: "/assets/uploads/courses/course1.jpg",
      classesCount: 45,
      description: "Complete syllabus coverage with PYQs, practice sets, and expert explanations.",
      slug: "ssc-gd-complete-course",
    },
    {
      id: 2,
      title: "SSC MTS Target Batch",
      category: "SSC MTS",
      categorySlug: "ssc-mts",
      thumbnail: "/assets/uploads/courses/course2.jpg",
      classesCount: 38,
      description: "Strategic preparation focused on previous year patterns for maximum marks.",
      slug: "ssc-mts-target-batch",
    },
    {
      id: 3,
      title: "SSC CHSL Success Pack",
      category: "SSC CHSL",
      categorySlug: "ssc-chsl",
      thumbnail: "/assets/uploads/courses/course3.jpg",
      classesCount: 52,
      description: "In-depth video solutions and topic-wise mastery for Tier 1 and Tier 2.",
      slug: "ssc-chsl-success-pack",
    },
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800">Popular Courses</h2>
          <p className="mt-3 text-gray-600">
            Learn with structured courses designed for SSC & competitive exams
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 group"
            >
              <div className="aspect-video relative overflow-hidden">
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  {/* Category as a Link */}
                  <Link
                    href={`/courses/category/${course.categorySlug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium text-orange-600 bg-orange-100 px-3 py-1 rounded-full hover:bg-orange-200 transition-colors"
                  >
                    📘 {course.category}
                  </Link>
                  <span className="text-sm text-gray-500">{course.classesCount} Classes</span>
                </div>

                <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover:text-orange-600 transition-colors">
                  {course.title}
                </h3>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {course.description}
                </p>

                <Link
                  href={`/courses/${course.slug}`}
                  className="inline-flex items-center text-orange-600 font-semibold hover:gap-2 transition-all"
                >
                  View Course <span className="ml-1">→</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BookmarkedCourses;