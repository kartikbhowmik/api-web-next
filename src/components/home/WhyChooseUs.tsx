const WhyChooseUs = () => {
  const features = [
    {
      icon: "📚",
      title: "Exam-wise PYQs",
      description: "Access previous year questions categorized exam-wise for focused and effective preparation.",
    },
    {
      icon: "🔍",
      title: "Filter Questions",
      description: "Quickly filter questions by subject, topic, year, or difficulty level.",
    },
    {
      icon: "🔖",
      title: "Bookmark PYQs",
      description: "Save important questions and revisit them anytime during your revision.",
    },
    {
      icon: "⬇️",
      title: "Download Bookmarked Questions",
      description: "Download your bookmarked questions and practice offline with ease.",
    },
    {
      icon: "🎥",
      title: "Video Solutions",
      description: "Understand concepts clearly with step-by-step video explanations.",
    },
    {
      icon: "⚡",
      title: "And Much More",
      description: "Regular updates, smart practice tools, and exam-focused features.",
    },
  ];

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Heading */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
            Why Choose <span className="text-orange-500">Solved PYQs</span>
          </h2>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            Everything you need to practice, analyze, and master previous year
            questions — all in one place.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <div className="text-orange-500 text-3xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;