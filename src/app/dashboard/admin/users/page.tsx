import {
  FaArrowDown,
  FaArrowUp,
  FaCheckCircle,
  FaClock,
  FaDownload,
  FaEllipsisH,
  FaFilter,
  FaLock,
  FaPlus,
  FaSearch,
  FaShieldAlt,
  FaUserCheck,
  FaUserClock,
  FaUserPlus,
  FaUserSlash,
} from "react-icons/fa";

const summaryCards = [
  {
    title: "Total users",
    value: "24,892",
    trend: "+8.2%",
    trendUp: true,
    icon: FaUserCheck,
    description: "Across all registration methods",
  },
  {
    title: "New this week",
    value: "1,284",
    trend: "+12.4%",
    trendUp: true,
    icon: FaUserPlus,
    description: "Compared to previous 7 days",
  },
  {
    title: "Suspended",
    value: "93",
    trend: "-2.1%",
    trendUp: true,
    icon: FaUserSlash,
    description: "Flagged for policy violations",
  },
  {
    title: "Pending verification",
    value: "427",
    trend: "+4.7%",
    trendUp: false,
    icon: FaUserClock,
    description: "Awaiting email or identity checks",
  },
];

const users = [
  {
    name: "Riya Sharma",
    email: "riya.sharma@example.com",
    role: "Student",
    plan: "Pro",
    status: "Active",
    riskLevel: "Low",
    lastLogin: "2 hours ago",
    joinedAt: "Jan 06, 2026",
  },
  {
    name: "Ankit Verma",
    email: "ankit.verma@example.com",
    role: "Mentor",
    plan: "Business",
    status: "Active",
    riskLevel: "Medium",
    lastLogin: "Yesterday",
    joinedAt: "Dec 14, 2025",
  },
  {
    name: "Maya Sen",
    email: "maya.sen@example.com",
    role: "Student",
    plan: "Free",
    status: "Pending",
    riskLevel: "Low",
    lastLogin: "5 days ago",
    joinedAt: "Feb 03, 2026",
  },
  {
    name: "Kabir Patel",
    email: "kabir.patel@example.com",
    role: "Affiliate",
    plan: "Pro",
    status: "Suspended",
    riskLevel: "High",
    lastLogin: "12 days ago",
    joinedAt: "Nov 21, 2025",
  },
  {
    name: "Fatima Noor",
    email: "fatima.noor@example.com",
    role: "Student",
    plan: "Free",
    status: "Active",
    riskLevel: "Low",
    lastLogin: "31 minutes ago",
    joinedAt: "Mar 19, 2026",
  },
];

const getStatusStyles = (status: string) => {
  if (status === "Active") return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (status === "Suspended") return "bg-red-50 text-red-700 ring-red-200";
  return "bg-amber-50 text-amber-700 ring-amber-200";
};

const getRiskStyles = (risk: string) => {
  if (risk === "Low") return "bg-sky-50 text-sky-700 ring-sky-200";
  if (risk === "Medium") return "bg-purple-50 text-purple-700 ring-purple-200";
  return "bg-red-50 text-red-700 ring-red-200";
};

export default function UsersAdminPage() {
  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">User Management & Analytics</h2>
            <p className="mt-2 max-w-3xl text-sm text-gray-600 sm:text-base">
              Monitor onboarding health, user security signals, plan distribution, and account lifecycle actions from one operational workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
              <FaDownload /> Export CSV
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-black">
              <FaPlus /> Create user
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.title} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                <Icon className="text-lg text-gray-700" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              <div className="mt-2 flex items-center gap-2 text-sm">
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium ${card.trendUp ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  {card.trendUp ? <FaArrowUp /> : <FaArrowDown />}
                  {card.trend}
                </span>
                <span className="text-gray-500">{card.description}</span>
              </div>
            </article>
          );
        })}
      </div>

      <article className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
          <label className="relative block">
            <span className="sr-only">Search users</span>
            <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search by name, email, ID"
              className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-500 focus:outline-none"
            />
          </label>
          <select className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-gray-500 focus:outline-none">
            <option>All roles</option>
            <option>Student</option>
            <option>Mentor</option>
            <option>Affiliate</option>
          </select>
          <select className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-gray-500 focus:outline-none">
            <option>All plans</option>
            <option>Free</option>
            <option>Pro</option>
            <option>Business</option>
          </select>
          <select className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-gray-500 focus:outline-none">
            <option>Any status</option>
            <option>Active</option>
            <option>Pending</option>
            <option>Suspended</option>
          </select>
          <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50">
            <FaFilter /> Filters
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Risk</th>
                <th className="px-4 py-3">Last login</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {users.map((user) => (
                <tr key={user.email} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{user.name}</div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{user.role}</td>
                  <td className="px-4 py-3 text-gray-700">{user.plan}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyles(user.status)}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getRiskStyles(user.riskLevel)}`}>
                      {user.riskLevel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{user.lastLogin}</td>
                  <td className="px-4 py-3 text-gray-700">{user.joinedAt}</td>
                  <td className="px-4 py-3">
                    <button className="rounded-md border border-gray-300 p-2 text-gray-600 hover:bg-gray-100" aria-label={`Open actions for ${user.name}`}>
                      <FaEllipsisH />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>

      <div className="grid gap-4 xl:grid-cols-3">
        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h3 className="text-base font-semibold text-gray-900">Governance & Compliance Controls</h3>
          <p className="mt-1 text-sm text-gray-600">Action blocks for future API integration (ban, role updates, reset authentication, trust reviews).</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left hover:border-gray-300 hover:bg-gray-100">
              <span className="flex items-center gap-2 font-medium text-gray-700"><FaShieldAlt /> Access & role policy</span>
              <FaCheckCircle className="text-emerald-600" />
            </button>
            <button className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left hover:border-gray-300 hover:bg-gray-100">
              <span className="flex items-center gap-2 font-medium text-gray-700"><FaLock /> Session security</span>
              <FaClock className="text-amber-600" />
            </button>
          </div>
        </article>

        <article className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900">Implementation Notes</h3>
          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li>• Keep API responses paginated and cursor-based.</li>
            <li>• Use server-side authorization checks per action.</li>
            <li>• Add audit logs for role/status changes.</li>
            <li>• Enforce RBAC before exposing management actions.</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
