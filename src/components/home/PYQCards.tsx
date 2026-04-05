import Link from "next/link";

const ExplorePYQSets = () => {
  // Dummy data - replace this with your API response later
  const pyqSets = [
    {
      id: 1,
      title: "SSC GD",
      icon: "📘",
      description: "Practice SSC GD previous year questions with exam-wise and topic-wise solutions.",
      slug: "ssc-gd",
    },
    {
      id: 2,
      title: "SSC MTS",
      icon: "📝",
      description: "Improve your speed and accuracy with solved SSC MTS PYQs from all years.",
      slug: "ssc-mts",
    },
    {
      id: 3,
      title: "SSC CHSL",
      icon: "🎓",
      description: "Master SSC CHSL with topic-wise and exam-wise PYQs along with video explanations.",
      slug: "ssc-chsl",
    },
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
            Explore PYQ Sets
          </h2>
          <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
            Choose your exam category and start practicing previous year
            questions with detailed solutions.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {pyqSets.map((set) => (
            <div
              key={set.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 p-8 text-center group"
            >
              <div className="w-16 h-16 mx-auto mb-5 flex items-center justify-center rounded-full bg-orange-100 text-orange-500 text-3xl group-hover:scale-110 transition-transform">
                {set.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                {set.title}
              </h3>
              <p className="text-gray-600 mb-6 min-h-[3rem]">
                {set.description}
              </p>
              <Link
                href={`/pyq-set/${set.slug}`}
                className="inline-block px-6 py-2 rounded-lg bg-orange-500 text-white font-medium hover:bg-orange-600 transition-colors shadow-sm hover:shadow-orange-200"
              >
                View PYQs
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ExplorePYQSets;