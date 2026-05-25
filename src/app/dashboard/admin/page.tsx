import { FaBlog, FaComments, FaGraduationCap, FaRegFile, FaEnvelope, FaUpload, FaMoneyBillWave, FaUsers } from "react-icons/fa";

const stats = [
  { label: "Blogs", link: "/dashboard/admin/blogs", value: "232", icon: FaBlog },
  { label: "Classes", link: "/dashboard/admin/courses", value: "126", icon: FaGraduationCap },
  { label: "PYQs", link: "/dashboard/admin/pyqs", value: "23,224", icon: FaRegFile },
  { label: "Users", link: "/dashboard/admin/users", value: "1,245", icon: FaUsers },
  { label: "Comments", link: "/dashboard/admin/comments", value: "234", icon: FaComments },
  { label: "Messages", link: "/dashboard/admin/messages", value: "96", icon: FaEnvelope },
  { label: "Storage", link: "/dashboard/admin/storage", value: "24 MB", icon: FaUpload },
  { label: "Revenue", link: "/dashboard/admin/payments", value: "12,346", icon: FaMoneyBillWave },
];

export default function AdminDashboardPage() {
  return (
    <section>
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <a href={item.link} key={item.label} className="block min-w-[220px] flex-none sm:min-w-0 sm:flex-auto">
              <article className="group min-w-[220px] flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-medium text-gray-500 group-hover:text-orange-500">{item.label}</h2>
                  <Icon className="text-lg text-gray-500 transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500" />
                </div>
                <p className="text-2xl font-bold text-gray-700 transition-colors duration-300 group-hover:text-orange-500">{item.value}</p>
              </article>
            </a>
          );
        })}
      </div>
    </section>
  );
}
