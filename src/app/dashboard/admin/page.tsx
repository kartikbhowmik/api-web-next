import { FaChartBar, FaBook, FaGraduationCap, FaComments, FaUsers, FaMoneyBillWave } from "react-icons/fa";

const stats = [
  { label: "Total Blogs", value: "1,248", icon: FaBook, color: "text-blue-600" },
  { label: "Total Courses", value: "126", icon: FaGraduationCap, color: "text-violet-600" },
  { label: "Comments", value: "8,934", icon: FaComments, color: "text-amber-600" },
  { label: "Users", value: "54,112", icon: FaUsers, color: "text-emerald-600" },
  { label: "Revenue", value: "$72,340", icon: FaMoneyBillWave, color: "text-rose-600" },
];

export default function AdminDashboardPage() {
  return (
    <section className="min-h-screen w-full bg-gray-100 p-4 md:p-6">
      <header className="mb-6 rounded-xl bg-white px-5 py-4 shadow-sm border border-gray-200 flex items-center gap-3">
        <FaChartBar className="text-gray-700" />
        <h1 className="text-xl font-semibold text-gray-900">Analytics</h1>
      </header>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-medium text-gray-500">{item.label}</h2>
                <Icon className={`text-lg ${item.color}`} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{item.value}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
