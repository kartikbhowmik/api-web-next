import { FaBlog, FaComments, FaGraduationCap, FaMoneyBillWave, FaUsers } from "react-icons/fa";

const stats = [
  { label: "Total Blogs", value: "1,248", icon: FaBlog },
  { label: "Total Courses", value: "126", icon: FaGraduationCap },
  { label: "Comments", value: "8,934", icon: FaComments },
  { label: "Users", value: "54,112", icon: FaUsers },
  { label: "Revenue", value: "$72,340", icon: FaMoneyBillWave },
];

export default function AdminDashboardPage() {
  return (
    <section>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-blue-300 group"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-medium text-gray-500">{item.label}</h2>
                <Icon className="text-lg text-gray-700 transition-transform duration-300 group-hover:scale-110 group-hover:text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900 transition-colors duration-300 group-hover:text-blue-700">{item.value}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
