import Link from 'next/link';
import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";

const categories = ["All", "SSC", "Railway", "Banking", "Assam", "West Bengal"];

// Expanded Dummy Data: 12 unique items per category to support pagination
const allExams = [
  ...["SSC", "Railway", "Banking", "Assam", "West Bengal"].flatMap((cat) => 
    Array.from({ length: 12 }, (_, i) => ({
      id: `${cat}-${i + 1}`,
      category: cat,
      title: `${cat} Set ${i + 1}`,
      icon: ["📘", "📝", "🎓", "🖋️", "📚"][i % 5],
      desc: `Comprehensive ${cat} previous year questions with full solutions for practice set ${i + 1}.`
    }))
  )
];

const ITEMS_PER_PAGE = 6;

export default function PYQsPageData({ selectedCategory, currentPage }: { selectedCategory: string, currentPage: number }) {
  
  // 1. Filter data based on category
  const filteredExams = selectedCategory === "All" 
    ? allExams 
    : allExams.filter(exam => exam.category === selectedCategory);

  // 2. Pagination Logic
  const totalItems = filteredExams.length;
  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedExams = filteredExams.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Category Links */}
      <div className="flex flex-wrap gap-3 justify-center md:justify-start mb-8">
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/pyqs?category=${cat}&page=1`}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition duration-300 ${
              selectedCategory === cat 
              ? "bg-orange-500 text-white shadow-md" 
              : "bg-orange-100 text-orange-700 border border-orange-200 hover:bg-orange-500 hover:text-white"
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Cards Grid (6 items max) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {paginatedExams.length > 0 ? (
          paginatedExams.map((exam) => (
            <div key={exam.id} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-8 text-center border border-gray-50">
              <div className="w-16 h-16 mx-auto mb-5 flex items-center justify-center rounded-full bg-orange-100 text-orange-500 text-3xl">
                {exam.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">{exam.title}</h3>
              <p className="text-gray-600 mb-6">{exam.desc}</p>
              <Link href="/pyq-set-info" className="inline-block px-6 py-2 rounded-lg bg-orange-500 text-white font-medium hover:bg-orange-600 transition">
                View PYQs
              </Link>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-gray-400">No exams found for this selection.</div>
        )}
      </div>

      {/* Pagination Links */}
      {totalPages > 1 && (
        <div className="mt-12 flex flex-wrap items-center justify-center md:justify-end gap-2">
          {/* Back Link */}
          <Link 
            href={`/pyqs?category=${selectedCategory}&page=${Math.max(1, currentPage - 1)}`}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${currentPage === 1 && 'pointer-events-none opacity-50'}`}
          >
            <FaArrowLeft />
          </Link>
          
          {/* Numbered Links */}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <Link 
              key={num}
              href={`/pyqs?category=${selectedCategory}&page=${num}`}
              className={`w-8 h-8 rounded font-bold transition flex items-center justify-center ${
                currentPage === num ? "bg-orange-400 text-white" : "bg-orange-200 text-orange-600 hover:bg-orange-400 hover:text-white"
              }`}
            >
              {num}
            </Link>
          ))}

          {/* Next Link */}
          <Link 
            href={`/pyqs?category=${selectedCategory}&page=${Math.min(totalPages, currentPage + 1)}`}
            className={`bg-orange-200 hover:bg-orange-400 transition w-14 h-8 rounded text-orange-600 hover:text-white flex items-center justify-center ${currentPage === totalPages && 'pointer-events-none opacity-50'}`}
          >
            <FaArrowRight />
          </Link>
        </div>
      )}
    </div>
  );
}