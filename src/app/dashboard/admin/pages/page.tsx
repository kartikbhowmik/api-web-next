import Link from "next/link";
import { FaEye, FaFileAlt, FaGlobe, FaLock, FaPenNib, FaPlus, FaRegEdit, FaRegTrashAlt, FaSearch, FaSyncAlt } from "react-icons/fa";

type PageStatus = "Public" | "Private" | "Draft" | "Trash";

type PageSummaryCard = {
  label: "All" | "Public" | "Private" | "Draft" | "Trash";
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  ringClass: string;
};

type PageRow = {
  serialNo: string;
  title: string;
  status: PageStatus;
  date: string;
};

const pageSummaryCards: PageSummaryCard[] = [
  { label: "All", value: "10", icon: FaFileAlt, colorClass: "text-blue-500", ringClass: "ring-blue-100" },
  { label: "Public", value: "04", icon: FaGlobe, colorClass: "text-emerald-500", ringClass: "ring-emerald-100" },
  { label: "Private", value: "02", icon: FaLock, colorClass: "text-violet-500", ringClass: "ring-violet-100" },
  { label: "Draft", value: "01", icon: FaPenNib, colorClass: "text-amber-500", ringClass: "ring-amber-100" },
  { label: "Trash", value: "03", icon: FaRegTrashAlt, colorClass: "text-rose-500", ringClass: "ring-rose-100" },
];

const pagesTableData: PageRow[] = [
  { serialNo: "01", title: "About Us", status: "Public", date: "2026-05-12" },
  { serialNo: "02", title: "Privacy Policy", status: "Public", date: "2026-05-09" },
  { serialNo: "03", title: "Terms & Conditions", status: "Private", date: "2026-05-06" },
  { serialNo: "04", title: "Refund Policy", status: "Draft", date: "2026-05-02" },
  { serialNo: "05", title: "Landing Campaign - Summer", status: "Trash", date: "2026-04-30" },
];

const statusPillClassMap: Record<PageStatus, string> = {
  Public: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Private: "bg-violet-100 text-violet-700 border-violet-200",
  Draft: "bg-amber-100 text-amber-700 border-amber-200",
  Trash: "bg-rose-100 text-rose-700 border-rose-200",
};

export default function PagesAdminPage() {
  return (
    <section className="space-y-8">
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {pageSummaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <article
              key={item.label}
              className={`group min-w-[220px] flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm ring-1 ${item.ringClass} transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5`}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label}</h2>
                <Icon className={`text-lg ${item.colorClass} transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500`} />
              </div>
              <p className={`text-2xl font-bold ${item.colorClass} transition-colors duration-300 group-hover:text-orange-500`}>{item.value}</p>
            </article>
          );
        })}
      </div>

      <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            <button className="h-8 rounded border border-blue-500 bg-blue-500 px-4 font-semibold text-white transition-colors duration-300">All</button>
            <button className="h-8 rounded border border-emerald-500 px-4 font-semibold text-emerald-500 transition-colors duration-300 hover:bg-emerald-500 hover:text-white">Public</button>
            <button className="h-8 rounded border border-violet-500 px-4 font-semibold text-violet-500 transition-colors duration-300 hover:bg-violet-500 hover:text-white">Private</button>
            <button className="h-8 rounded border border-amber-500 px-4 font-semibold text-amber-500 transition-colors duration-300 hover:bg-amber-500 hover:text-white">Draft</button>
            <button className="h-8 rounded border border-rose-500 px-4 font-semibold text-rose-500 transition-colors duration-300 hover:bg-rose-500 hover:text-white">Trash</button>
            <button className="flex h-8 w-8 items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white">
              <FaSyncAlt />
            </button>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
            <Link
              href="/dashboard/admin/pages/create"
              className="inline-flex h-9 items-center justify-center gap-2 rounded border border-orange-500 bg-orange-500 px-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-orange-600"
            >
              <FaPlus /> Create Page
            </Link>
            <div className="flex w-full items-center sm:w-auto">
              <input
                type="text"
                placeholder="Search by page title..."
                className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-80"
              />
              <button className="flex h-9 w-10 items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700">
                <FaSearch />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full border-collapse text-sm">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
                <th className="border border-slate-300 px-4 py-3 text-center">Serial No</th>
                <th className="border border-slate-300 px-4 py-3">Title</th>
                <th className="border border-slate-300 px-4 py-3">Status</th>
                <th className="border border-slate-300 px-4 py-3">Date</th>
                <th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagesTableData.map((page) => (
                <tr key={`${page.serialNo}-${page.title}`} className="transition-colors duration-150 hover:bg-slate-50">
                  <td className="border border-slate-300 px-4 py-3 text-center font-medium text-gray-600">{page.serialNo}</td>
                  <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{page.title}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillClassMap[page.status]}`}>
                      {page.status}
                    </span>
                  </td>
                  <td className="border border-slate-300 px-4 py-3 text-gray-600">{page.date}</td>
                  <td className="border border-slate-300 px-4 py-3">
                    <div className="flex items-center justify-center gap-4 text-base">
                      <button className="text-emerald-600 transition-colors hover:text-emerald-800" title="Read page">
                        <FaEye />
                      </button>
                      <button className="text-blue-600 transition-colors hover:text-blue-800" title="Edit page">
                        <FaRegEdit />
                      </button>
                      <button className="text-rose-600 transition-colors hover:text-rose-800" title="Delete page">
                        <FaRegTrashAlt />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
