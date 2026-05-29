"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { extractApiError } from "@/lib/api-client";
import { FaCheckCircle, FaChevronLeft, FaChevronRight, FaEllipsisH, FaGoogle, FaPlus, FaSearch, FaSyncAlt, FaTrashAlt, FaUserClock, FaUserEdit, FaUserShield, FaUserSlash, FaUsers } from "react-icons/fa";

type UserStatus = "Active" | "Suspended" | "Deleting";
type UserPlanType = "Free" | "Paid";
type AuthProvider = "Local" | "Google" | "Local + Google";
type UserFilter = "Total" | "Active" | "Suspended" | "Deleting" | "Local" | "Google" | "Both" | "Free" | "Paid" | "Today Login";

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
  { label: "Both", icon: FaUsers, colorClass: "text-indigo-500", borderClass: "border-indigo-500", activeBgClass: "bg-indigo-500", hoverClass: "hover:bg-indigo-500" },
  { label: "Free", icon: FaUserSlash, colorClass: "text-rose-500", borderClass: "border-rose-500", activeBgClass: "bg-rose-500", hoverClass: "hover:bg-rose-500" },
  { label: "Paid", icon: FaCheckCircle, colorClass: "text-emerald-500", borderClass: "border-emerald-500", activeBgClass: "bg-emerald-500", hoverClass: "hover:bg-emerald-500" },
  { label: "Today Login", icon: FaUserClock, colorClass: "text-violet-500", borderClass: "border-violet-500", activeBgClass: "bg-violet-500", hoverClass: "hover:bg-violet-500" },
];

const statusPillClassMap: Record<UserStatus, string> = {
  Active: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Suspended: "bg-rose-100 text-rose-700 border-rose-200",
  Deleting: "bg-amber-100 text-amber-700 border-amber-200",
};
const providerPillClassMap: Record<AuthProvider, string> = {
  Local: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Google: "bg-orange-100 text-orange-700 border-orange-200",
  "Local + Google": "bg-indigo-100 text-indigo-700 border-indigo-200",
};
const typePillClassMap: Record<UserPlanType, string> = {
  Free: "bg-rose-100 text-rose-700 border-rose-200",
  Paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const ROWS_PER_PAGE = 10;

const isTodayLogin = (lastLogin: string) => lastLogin.includes("h ago") || lastLogin.includes("m ago");

type UserApiData = {
  id: string;
  name: string;
  email: string;
  statusLabel: UserStatus;
  authProviderLabel: AuthProvider;
  type: UserPlanType;
  last_login: string | null;
  joinedOn: string;
  createdAt: string;
};

type UsersListResponse = {
  success: boolean;
  message: string;
  data: UserApiData[];
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatLastLogin(value: string | null) {
  if (!value) return "Never";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return "now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function mapApiUser(user: UserApiData): UserRow {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.statusLabel,
    lastLogin: formatLastLogin(user.last_login),
    joinedOn: formatDate(user.joinedOn || user.createdAt),
    authProvider: user.authProviderLabel,
    type: user.type,
  };
}

export default function UsersAdminPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [activeFilter, setActiveFilter] = useState<UserFilter>("Total");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuUserId, setOpenMenuUserId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const fetchUsers = useCallback(async ({ showToast = false }: { showToast?: boolean } = {}) => {
    setRefreshing(true);
    setErrorMessage(null);

    try {
      const response = await axios.get<UsersListResponse>("/api/v1/admin/users");
      setUsers(response.data.data.map(mapApiUser));
      if (showToast) {
        setToast("Users refreshed successfully.");
        window.setTimeout(() => setToast(null), 2800);
      }
    } catch (error) {
      const apiError = extractApiError(error);
      setErrorMessage(apiError.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const tableUsers = users;

  const counts = useMemo(() => ({
    Total: tableUsers.length,
    Active: tableUsers.filter((u) => u.status === "Active").length,
    Suspended: tableUsers.filter((u) => u.status === "Suspended").length,
    Deleting: tableUsers.filter((u) => u.status === "Deleting").length,
    Local: tableUsers.filter((u) => u.authProvider === "Local").length,
    Google: tableUsers.filter((u) => u.authProvider === "Google").length,
    Both: tableUsers.filter((u) => u.authProvider === "Local + Google").length,
    Free: tableUsers.filter((u) => u.type === "Free").length,
    Paid: tableUsers.filter((u) => u.type === "Paid").length,
    "Today Login": tableUsers.filter((u) => isTodayLogin(u.lastLogin)).length,
  }), [tableUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tableUsers.filter((item) => {
      const matchesOneFilter =
        activeFilter === "Total" ||
        item.status === activeFilter ||
        item.type === activeFilter ||
        (activeFilter === "Local" && item.authProvider === "Local") ||
        (activeFilter === "Google" && item.authProvider === "Google") ||
        (activeFilter === "Both" && item.authProvider === "Local + Google") ||
        (activeFilter === "Today Login" && isTodayLogin(item.lastLogin));
      const matchesSearch = q.length === 0 || [item.name, item.email, item.status, item.authProvider, item.type, item.joinedOn].some((value) => value.toLowerCase().includes(q));
      return matchesOneFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm, tableUsers]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ROWS_PER_PAGE));

  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedUsers = filteredUsers.slice((safeCurrentPage - 1) * ROWS_PER_PAGE, safeCurrentPage * ROWS_PER_PAGE);
  const startRecord = filteredUsers.length === 0 ? 0 : (safeCurrentPage - 1) * ROWS_PER_PAGE + 1;
  const endRecord = (safeCurrentPage - 1) * ROWS_PER_PAGE + paginatedUsers.length;

  const pageWindowStart = Math.floor((safeCurrentPage - 1) / 5) * 5 + 1;
  const pageNumbers = Array.from({ length: Math.min(5, totalPages - pageWindowStart + 1) }, (_, idx) => pageWindowStart + idx);

  const refreshUsers = () => {
    setActiveFilter("Total");
    setSearchTerm("");
    setCurrentPage(1);
    setOpenMenuUserId(null);
    fetchUsers({ showToast: true });
  };

  return (
    <section className="space-y-8">
      {toast && <div className="pointer-events-none fixed right-5 top-5 z-[90] w-full max-w-sm"><div className="admin-toast relative flex items-center gap-3 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-700 shadow-2xl"><FaCheckCircle className="text-emerald-500" />{toast}</div></div>}
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
        {userSummaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.label} onClick={() => { setActiveFilter(item.label); setCurrentPage(1); }} className="group min-w-[220px] cursor-pointer flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label === "Both" ? "Local + Google" : item.label}</h2>
                <Icon className={`text-lg ${item.colorClass}`} />
              </div>
              <p className={`text-2xl font-bold ${item.colorClass}`}>{counts[item.label]}</p>
            </article>
          );
        })}
      </div>

      <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        {errorMessage && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{errorMessage}</div>}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
            <button onClick={refreshUsers} disabled={refreshing} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white disabled:cursor-wait disabled:opacity-70" title="Refresh data"><FaSyncAlt className={refreshing ? "animate-spin" : ""} /></button>
            {userSummaryCards.map((card) => {
              const isActive = activeFilter === card.label;
              const cardLabel = card.label === "Both" ? "Local + Google" : card.label;
              return (
                <button key={card.label} onClick={() => { setActiveFilter(card.label); setCurrentPage(1); }} className={`h-8 cursor-pointer rounded border px-4 font-semibold transition-colors duration-300 ${isActive ? `${card.borderClass} ${card.activeBgClass} text-white` : `${card.borderClass} ${card.colorClass} ${card.hoverClass} hover:text-white`}`}>
                  {cardLabel}
                </button>
              );
            })}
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
          <table className="min-w-[980px] w-full border-collapse text-xs">
            <thead><tr className="bg-orange-100 text-left text-slate-800"><th className="border border-slate-300 px-4 py-3 text-center">Serial No</th><th className="border border-slate-300 px-4 py-3">Name</th><th className="border border-slate-300 px-4 py-3">Email</th><th className="border border-slate-300 px-4 py-3">Join on</th><th className="border border-slate-300 px-4 py-3">Last Login</th><th className="border border-slate-300 px-4 py-3">Auth Provider</th><th className="border border-slate-300 px-4 py-3">Type</th><th className="border border-slate-300 px-4 py-3">Status</th><th className="border border-slate-300 px-4 py-3 text-center">Actions</th></tr></thead>
            <tbody>{paginatedUsers.length > 0 ? paginatedUsers.map((user, idx) => <tr key={user.id} className="hover:bg-slate-50"><td className="border border-slate-300 px-4 py-3 text-center">{String((currentPage - 1) * ROWS_PER_PAGE + idx + 1).padStart(2, "0")}</td><td className="border border-slate-300 px-4 py-3">{user.name}</td><td className="border border-slate-300 px-4 py-3"><span className="cursor-pointer text-blue-600 hover:underline">{user.email}</span></td><td className="border border-slate-300 px-4 py-3">{user.joinedOn}</td><td className="border border-slate-300 px-4 py-3">{user.lastLogin}</td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${providerPillClassMap[user.authProvider]}`}>{user.authProvider}</span></td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${typePillClassMap[user.type]}`}>{user.type}</span></td><td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillClassMap[user.status]}`}>{user.status}</span></td><td className="relative border border-slate-300 px-4 py-3 text-center"><button onClick={() => setOpenMenuUserId((prev) => prev === user.id ? null : user.id)} className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-gray-300 text-gray-700 transition hover:bg-gray-100"><FaEllipsisH /></button><div className={`absolute right-4 top-12 z-20 w-36 origin-top-right rounded-lg border border-gray-200 bg-white p-1 text-left shadow-xl transition-all duration-200 ${openMenuUserId === user.id ? "pointer-events-auto scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"}`}><button className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><FaUsers className="text-xs" /> Profile</button><button className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><FaUserEdit className="text-xs" /> Edit</button></div></td></tr>) : <tr><td colSpan={9} className="border border-slate-300 px-4 py-10 text-center text-sm text-slate-500">{loading ? "Loading users..." : "No users found."}</td></tr>}</tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-gray-200 pt-4 text-sm text-gray-600 sm:flex-row sm:items-center sm:justify-between"><p>Show {paginatedUsers.length} records ({startRecord}-{endRecord}) out-of {filteredUsers.length} records</p><div className="flex items-center gap-2"><button onClick={() => setCurrentPage(() => Math.max(1, safeCurrentPage - 1))} disabled={safeCurrentPage === 1} className="inline-flex h-9 w-9 items-center justify-center rounded border border-gray-300 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"><FaChevronLeft /></button>{pageNumbers.map((page)=> <button key={page} onClick={() => setCurrentPage(page)} className={`inline-flex h-9 min-w-9 items-center justify-center rounded border px-3 ${safeCurrentPage===page ? "border-orange-500 bg-orange-500 text-white" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}>{page}</button>)}<button onClick={() => setCurrentPage(() => Math.min(totalPages, safeCurrentPage + 1))} disabled={safeCurrentPage === totalPages} className="inline-flex h-9 w-9 items-center justify-center rounded border border-gray-300 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"><FaChevronRight /></button></div></div>
      </div>
    </section>
  );
}
