"use client";

import { useMemo, useState } from "react";
import {
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaEllipsisH,
  FaFilter,
  FaPlus,
  FaSearch,
  FaSyncAlt,
  FaTrashAlt,
  FaUserEdit,
  FaUserShield,
  FaUsers,
  FaUserSlash,
} from "react-icons/fa";

type UserStatus = "Active" | "Suspended" | "Deleting";
type UserPlanType = "Free" | "Paid";
type AuthProvider = "Local" | "Google";
type UserFilter = "Total" | UserStatus;

type UserSummaryCard = {
  label: UserFilter;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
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
  { label: "Total", icon: FaUsers, colorClass: "text-blue-500" },
  { label: "Active", icon: FaCheckCircle, colorClass: "text-emerald-500" },
  { label: "Suspended", icon: FaUserSlash, colorClass: "text-rose-500" },
  { label: "Deleting", icon: FaTrashAlt, colorClass: "text-amber-500" },
];

const initialUsers: UserRow[] = [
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
  { id: "u11", name: "Tara Jain", email: "tara.jain@example.com", status: "Active", lastLogin: "8h ago", joinedOn: "14 Apr 2026", authProvider: "Google", type: "Paid" },
  { id: "u12", name: "Dev Mehta", email: "dev.mehta@example.com", status: "Suspended", lastLogin: "4d ago", joinedOn: "12 Apr 2026", authProvider: "Local", type: "Free" },
];

const statusPillClassMap: Record<UserStatus, string> = {
  Active: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Suspended: "bg-rose-100 text-rose-700 border-rose-200",
  Deleting: "bg-amber-100 text-amber-700 border-amber-200",
};

const providerPillClassMap: Record<AuthProvider, string> = {
  Local: "bg-slate-100 text-slate-700 border-slate-200",
  Google: "bg-blue-100 text-blue-700 border-blue-200",
};

const typePillClassMap: Record<UserPlanType, string> = {
  Free: "bg-violet-100 text-violet-700 border-violet-200",
  Paid: "bg-orange-100 text-orange-700 border-orange-200",
};

const ROWS_PER_PAGE = 10;

export default function UsersAdminPage() {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [activeFilter, setActiveFilter] = useState<UserFilter>("Total");
  const [searchTerm, setSearchTerm] = useState("");
  const [openActionMenuFor, setOpenActionMenuFor] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const counts = useMemo(() => {
    const byStatus = users.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      { Active: 0, Suspended: 0, Deleting: 0 },
    );

    return {
      Total: users.length,
      Active: byStatus.Active,
      Suspended: byStatus.Suspended,
      Deleting: byStatus.Deleting,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((item) => {
      const matchesFilter = activeFilter === "Total" || item.status === activeFilter;
      const matchesSearch = q.length === 0 || [item.name, item.email, item.status, item.authProvider, item.type, item.joinedOn].some((value) => value.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm, users]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / ROWS_PER_PAGE));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ROWS_PER_PAGE;
    return filteredUsers.slice(start, start + ROWS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  const resetView = () => {
    setUsers(initialUsers);
    setActiveFilter("Total");
    setSearchTerm("");
    setOpenActionMenuFor(null);
    setCurrentPage(1);
  };

  const handleFilterChange = (filter: UserFilter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
    setOpenActionMenuFor(null);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  return (
    <section className="space-y-8" onClick={() => setOpenActionMenuFor(null)}>
      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {userSummaryCards.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.label}
              onClick={(event) => {
                event.stopPropagation();
                handleFilterChange(item.label);
              }}
              className="group min-w-[220px] cursor-pointer flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label}</h2>
                <Icon className={`text-lg ${item.colorClass} transition-transform duration-300 group-hover:scale-110 group-hover:text-orange-500`} />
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
              const color = card.colorClass.replace("text", "border");
              const bg = card.colorClass.replace("text", "bg");
              return (
                <button
                  key={card.label}
                  onClick={(event) => {
                    event.stopPropagation();
                    handleFilterChange(card.label);
                  }}
                  className={`h-8 cursor-pointer rounded border px-4 font-semibold transition-colors duration-300 ${isActive ? `${color} ${bg} text-white` : `${color} ${card.colorClass} hover:text-white ${bg.replace("-500", "-500 hover:bg-opacity-100")} hover:bg-opacity-100`}`}
                >
                  {card.label}
                </button>
              );
            })}
            <button onClick={(event) => { event.stopPropagation(); resetView(); }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 transition-colors duration-300 hover:bg-blue-500 hover:text-white" title="Refresh data">
              <FaSyncAlt />
            </button>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
            <button className="inline-flex h-9 items-center justify-center gap-2 rounded border border-orange-500 bg-orange-500 px-4 text-sm font-semibold text-white transition-colors duration-300 hover:bg-orange-600">
              <FaPlus /> Create User
            </button>
            <button className="inline-flex h-9 items-center justify-center gap-2 rounded border border-gray-300 px-4 text-sm font-semibold text-gray-700 transition-colors duration-300 hover:bg-gray-100">
              <FaFilter /> Filters
            </button>
            <div className="flex w-full items-center sm:w-auto">
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="Search user..."
                className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-orange-400 sm:px-4 lg:w-96"
              />
              <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white transition-colors duration-300 hover:bg-gray-700" title="Search">
                <FaSearch />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[980px] w-full border-collapse text-sm">
            <thead>
              <tr className="bg-orange-100 text-left text-slate-800">
                <th className="border border-slate-300 px-4 py-3 text-center">Serial No</th>
                <th className="border border-slate-300 px-4 py-3">Name</th>
                <th className="border border-slate-300 px-4 py-3">Email</th>
                <th className="border border-slate-300 px-4 py-3">Status</th>
                <th className="border border-slate-300 px-4 py-3">Last Login</th>
                <th className="border border-slate-300 px-4 py-3">Join On</th>
                <th className="border border-slate-300 px-4 py-3">Auth Provider</th>
                <th className="border border-slate-300 px-4 py-3">Type</th>
                <th className="border border-slate-300 px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.length > 0 ? paginatedUsers.map((user, idx) => {
                const serial = (currentPage - 1) * ROWS_PER_PAGE + idx + 1;
                const menuOpen = openActionMenuFor === user.id;
                return (
                  <tr key={user.id} className="transition-colors duration-150 hover:bg-slate-50">
                    <td className="border border-slate-300 px-4 py-3 text-center font-medium text-gray-600">{String(serial).padStart(2, "0")}</td>
                    <td className="border border-slate-300 px-4 py-3 font-medium text-gray-800">{user.name}</td>
                    <td className="border border-slate-300 px-4 py-3 text-gray-600">{user.email}</td>
                    <td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusPillClassMap[user.status]}`}>{user.status}</span></td>
                    <td className="border border-slate-300 px-4 py-3 text-gray-600">{user.lastLogin}</td>
                    <td className="border border-slate-300 px-4 py-3 text-gray-600">{user.joinedOn}</td>
                    <td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${providerPillClassMap[user.authProvider]}`}>{user.authProvider}</span></td>
                    <td className="border border-slate-300 px-4 py-3"><span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${typePillClassMap[user.type]}`}>{user.type}</span></td>
                    <td className="relative border border-slate-300 px-4 py-3 text-center">
                      <button
                        onClick={(event) => {
                          event.stopPropagation();
                          setOpenActionMenuFor((prev) => (prev === user.id ? null : user.id));
                        }}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-gray-300 text-gray-700 transition hover:bg-gray-100"
                        aria-label={`Open actions for ${user.name}`}
                      >
                        <FaEllipsisH />
                      </button>

                      {menuOpen && (
                        <div className="absolute right-6 top-12 z-20 w-36 rounded-xl border border-gray-200 bg-white p-1.5 text-left shadow-xl">
                          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><FaUserShield className="text-emerald-600" />Profile</button>
                          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"><FaUserEdit className="text-blue-600" />Edit</button>
                          <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-rose-50"><FaTrashAlt className="text-rose-600" />Delete</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={9} className="border border-slate-300 px-4 py-10 text-center text-sm text-slate-500">No users found for selected filters/search.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-gray-200 pt-4 text-sm text-gray-600 sm:flex-row sm:items-center">
          <p>
            Showing <span className="font-semibold text-gray-800">{paginatedUsers.length === 0 ? 0 : (currentPage - 1) * ROWS_PER_PAGE + 1}</span> to{" "}
            <span className="font-semibold text-gray-800">{(currentPage - 1) * ROWS_PER_PAGE + paginatedUsers.length}</span> of <span className="font-semibold text-gray-800">{filteredUsers.length}</span> users
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="inline-flex h-9 items-center gap-2 rounded border border-gray-300 px-3 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FaChevronLeft /> Prev
            </button>
            <span className="rounded border border-gray-300 px-3 py-1.5 font-medium text-gray-800">{currentPage} / {totalPages}</span>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="inline-flex h-9 items-center gap-2 rounded border border-gray-300 px-3 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next <FaChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
