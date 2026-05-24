"use client";

import { useMemo, useState } from "react";
import { FaCheckCircle, FaChevronLeft, FaChevronRight, FaEllipsisH, FaGoogle, FaPlus, FaSearch, FaSyncAlt, FaTrashAlt, FaUserClock, FaUserShield, FaUserSlash, FaUsers } from "react-icons/fa";

type UserStatus = "Active" | "Suspended" | "Deleting";
type UserPlanType = "Free" | "Paid";
type AuthProvider = "Local" | "Google";
type UserFilter = "Total" | "Active" | "Suspended" | "Deleting" | "Local" | "Google" | "Free" | "Paid" | "Today Login";

type UserSummaryCard = {
  label: UserFilter;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  borderClass: string;
  activeBgClass: string;
  hoverClass: string;
};

type UserRow = {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  lastLogin: string;
  joinedOn: string;
  authProvider: AuthProvider;
  type: UserPlanType;
};

const userSummaryCards: UserSummaryCard[] = [
  { label: "Total", icon: FaUsers, colorClass: "text-blue-500", borderClass: "border-blue-500", activeBgClass: "bg-blue-500", hoverClass: "hover:bg-blue-500" },
  { label: "Active", icon: FaCheckCircle, colorClass: "text-emerald-500", borderClass: "border-emerald-500", activeBgClass: "bg-emerald-500", hoverClass: "hover:bg-emerald-500" },
  { label: "Suspended", icon: FaUserSlash, colorClass: "text-rose-500", borderClass: "border-rose-500", activeBgClass: "bg-rose-500", hoverClass: "hover:bg-rose-500" },
  { label: "Deleting", icon: FaTrashAlt, colorClass: "text-amber-500", borderClass: "border-amber-500", activeBgClass: "bg-amber-500", hoverClass: "hover:bg-amber-500" },
  { label: "Local", icon: FaUserShield, colorClass: "text-emerald-500", borderClass: "border-emerald-500", activeBgClass: "bg-emerald-500", hoverClass: "hover:bg-emerald-500" },
  { label: "Google", icon: FaGoogle, colorClass: "text-orange-500", borderClass: "border-orange-500", activeBgClass: "bg-orange-500", hoverClass: "hover:bg-orange-500" },
  { label: "Free", icon: FaUserSlash, colorClass: "text-rose-500", borderClass: "border-rose-500", activeBgClass: "bg-rose-500", hoverClass: "hover:bg-rose-500" },
  { label: "Paid", icon: FaCheckCircle, colorClass: "text-emerald-500", borderClass: "border-emerald-500", activeBgClass: "bg-emerald-500", hoverClass: "hover:bg-emerald-500" },
  { label: "Today Login", icon: FaUserClock, colorClass: "text-violet-500", borderClass: "border-violet-500", activeBgClass: "bg-violet-500", hoverClass: "hover:bg-violet-500" },
];

const baseUsers: UserRow[] = [
  { id: "u1", name: "Riya Sharma", email: "riya.sharma@example.com", status: "Active", lastLogin: "2h ago", joinedOn: "15 May 2026", authProvider: "Local", type: "Paid" },
  { id: "u2", name: "Ankit Verma", email: "ankit.verma@example.com", status: "Active", lastLogin: "1d ago", joinedOn: "11 May 2026", authProvider: "Google", type: "Paid" },
  { id: "u3", name: "Maya Sen", email: "maya.sen@example.com", status: "Suspended", lastLogin: "5d ago", joinedOn: "06 May 2026", authProvider: "Local", type: "Free" },
  { id: "u4", name: "Kabir Patel", email: "kabir.patel@example.com", status: "Deleting", lastLogin: "12d ago", joinedOn: "03 May 2026", authProvider: "Google", type: "Free" },
  { id: "u5", name: "Fatima Noor", email: "fatima.noor@example.com", status: "Active", lastLogin: "31m ago", joinedOn: "01 May 2026", authProvider: "Local", type: "Paid" },
  { id: "u6", name: "Nikhil Das", email: "nikhil.das@example.com", status: "Active", lastLogin: "3h ago", joinedOn: "28 Apr 2026", authProvider: "Google", type: "Free" },
  { id: "u7", name: "Sana Khan", email: "sana.khan@example.com", status: "Suspended", lastLogin: "9d ago", joinedOn: "24 Apr 2026", authProvider: "Local", type: "Paid" },
  { id: "u8", name: "Rahul Roy", email: "rahul.roy@example.com", status: "Active", lastLogin: "6h ago", joinedOn: "20 Apr 2026", authProvider: "Local", type: "Free" },
  { id: "u9", name: "Isha Dutta", email: "isha.dutta@example.com", status: "Active", lastLogin: "2d ago", joinedOn: "18 Apr 2026", authProvider: "Google", type: "Paid" },
  { id: "u10", name: "Arjun Nair", email: "arjun.nair@example.com", status: "Deleting", lastLogin: "15d ago", joinedOn: "16 Apr 2026", authProvider: "Local", type: "Free" },
];

const initialUsers: UserRow[] = Array.from({ length: 100 }, (_, index) => {
  const base = baseUsers[index % baseUsers.length];
  const day = String((index % 28) + 1).padStart(2, "0");
  const monthOptions = ["May", "Apr", "Mar", "Feb", "Jan"];
  const month = monthOptions[index % monthOptions.length];
  const year = 2026;

  return {
    ...base,
    id: `u${index + 1}`,
    name: `${base.name} ${index + 1}`,
    email: `user${index + 1}@example.com`,
    joinedOn: `${day} ${month} ${year}`,
    lastLogin: index % 5 === 0 ? `${(index % 10) + 1}m ago` : index % 2 === 0 ? `${(index % 12) + 1}h ago` : `${(index % 7) + 1}d ago`,
  };
});

const statusPillClassMap: Record<UserStatus, string> = {
  Active: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Suspended: "bg-rose-100 text-rose-700 border-rose-200",
  Deleting: "bg-amber-100 text-amber-700 border-amber-200",
};
const providerPillClassMap: Record<AuthProvider, string> = {
  Local: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Google: "bg-orange-100 text-orange-700 border-orange-200",
};
const typePillClassMap: Record<UserPlanType, string> = {
  Free: "bg-rose-100 text-rose-700 border-rose-200",
  Paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const ROWS_PER_PAGE = 10;

export default function UsersAdminPage() {
  const [activeFilter, setActiveFilter] = useState<UserFilter>("Total");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const counts = useMemo(() => ({
    Total: initialUsers.length,
    Active: initialUsers.filter((u) => u.status === "Active").length,
    Suspended: initialUsers.filter((u) => u.status === "Suspended").length,
    Deleting: initialUsers.filter((u) => u.status === "Deleting").length,
    Local: initialUsers.filter((u) => u.authProvider === "Local").length,
    Google: initialUsers.filter((u) => u.authProvider === "Google").length,
    Free: initialUsers.filter((u) => u.type === "Free").length,
    Paid: initialUsers.filter((u) => u.type === "Paid").length,
    "Today Login": initialUsers.filter((u) => u.lastLogin.includes("h ago") || u.lastLogin.includes("m ago")).length,
  }), []);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return initialUsers.filter((item) => {
      const matchesOneFilter =
        activeFilter === "Total" || item.status === activeFilter || item.authProvider === activeFilter || item.type === activeFilter || (activeFilter === "Today Login" && (item.lastLogin.includes("h ago") || item.lastLogin.includes("m ago")));
      const matchesSearch = q.length === 0 || [item.name, item.email, item.status, item.authProvider, item.type, item.joinedOn].some((value) => value.toLowerCase().includes(q));
      return matchesOneFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ROWS_PER_PAGE));
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE);
  const startRecord = filteredUsers.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1;
  const endRecord = (currentPage - 1) * ROWS_PER_PAGE + paginatedUsers.length;

  return (
    <section className="space-y-8">
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {userSummaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} onClick={() => { setActiveFilter(item.label); setCurrentPage(1); }} className="group min-w-[220px] cursor-pointer flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label}</h2>
                <Icon className={`text-lg ${item.colorClass}`} />
              </div>
              <p className={`text-2xl font-bold ${item.colorClass}`}>{counts[item.label]}</p>
            </article>
          );
        })}
      </div>

      <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            {userSummaryCards.map((card) => {
              const isActive = activeFilter === card.label;
              return (
                <button key={card.label} onClick={() => { setActiveFilter(card.label); setCurrentPage(1); }} className={`h-8 cursor-pointer rounded border px-4 font-semibold transition-colors duration-300 ${isActive ? `${card.borderClass} ${card.activeBgClass} text-white` : `${card.borderClass} ${card.colorClass} ${card.hoverClass} hover:text-white`}`}>
                  {card.label}
                </button>
              );
            })}
            <button onClick={() => { setActiveFilter("Total"); setSearchTerm(""); setCurrentPage(1); }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white" title="Refresh data"><FaSyncAlt /></button>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
            <button className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded border border-orange-500 bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600"><FaPlus /> Create User</button>
            <div className="flex w-full items-center sm:w-auto">
              <input type="text" value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setCurrentPage(1); }} placeholder="Search..." className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm" />
              <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white"><FaSearch /></button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[980px] w-full border-collapse text-sm">
            <thead><tr className="bg-orange-100 text-left text-slate-800"><th className="border border-slate-300 px-4 py-3 text-center">Serial No</th><th className="border border-slate-300 px-4 py-3">Name</th><th className="border border-slate-300 px-4 py-3">Email</th><th className="border border-slate-300 px-4 py-3">Join on</th><th className="border border-slate-300 px-4 py-3">Last Login</th><th className="border border-slate-300 px-4 py-3">Auth Provider</th><th className="border border-slate-300 px-4 py-3">Type</th><th className="border border-slate-300 px-4 py-3">Status</th><th className="border border-slate-300 px-4 py-3 text-center">Actions</th></tr></thead>
            <tbody>{paginatedUsers.length > 0 ? paginatedUsers.map((user, idx) => <tr key={user.id} className="hover:bg-slate-50"><td className="border border-slate-300 px-4 py-3 text-center">{String((currentPage - 1) * ROWS_PER_PAGE + idx + 1).padStart(2, "0")}</td><td className="border border-slate-300 px-4 py-3">{user.name}</td><td className="border border-slate-300 px-4 py-3"><span className="cursor-pointer text-blue-600 hover:underline">{user.email}</span></td><td className="border border-slate-300 px-4 py-3">{user.joinedOn}</td><td className="border border-slate-300 px-4 py-3">{user.lastLogin}</td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${providerPillClassMap[user.authProvider]}`}>{user.authProvider}</span></td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${typePillClassMap[user.type]}`}>{user.type}</span></td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillClassMap[user.status]}`}>{user.status}</span></td><td className="border border-slate-300 px-4 py-3 text-center"><button className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"><FaEllipsisH /></button></td></tr>) : <tr><td colSpan={9} className="border border-slate-300 px-4 py-10 text-center text-sm text-slate-500">No users found.</td></tr>}</tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-gray-200 pt-4 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between"><p>Show {paginatedUsers.length} records ({startRecord}-{endRecord}) out-of {filteredUsers.length} records</p><div className="flex items-center gap-2"><button onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))} disabled={currentPage === 1} className="inline-flex h-9 w-9 items-center justify-center rounded border border-gray-300 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"><FaChevronLeft /></button>{[1,2,3,4].map((page)=> <button key={page} onClick={() => setCurrentPage(page)} className={`inline-flex h-9 min-w-9 items-center justify-center rounded border px-3 ${currentPage===page ? "border-orange-500 bg-orange-500 text-white" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}>{page}</button>)}<button onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))} disabled={currentPage === totalPages} className="inline-flex h-9 w-9 items-center justify-center rounded border border-gray-300 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"><FaChevronRight /></button></div></div>
      </div>
    </section>
  );
}
