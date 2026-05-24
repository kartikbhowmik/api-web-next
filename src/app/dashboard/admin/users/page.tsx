"use client";

import { useMemo, useState } from "react";
import {
  FaCheckCircle,
  FaPlus,
  FaSearch,
  FaSyncAlt,
  FaTrashAlt,
  FaUserShield,
  FaUsers,
  FaUserSlash,
  FaGoogle,
  FaUserClock,
} from "react-icons/fa";

type UserStatus = "Active" | "Suspended" | "Deleting";
type UserPlanType = "Free" | "Paid";
type AuthProvider = "Local" | "Google";
type UserFilter = "Total" | "Active" | "Suspended" | "Deleting" | "Local" | "Google" | "Free" | "Paid" | "Today Login";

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
  { label: "Local", icon: FaUserShield, colorClass: "text-emerald-500" },
  { label: "Google", icon: FaGoogle, colorClass: "text-orange-500" },
  { label: "Free", icon: FaUserSlash, colorClass: "text-rose-500" },
  { label: "Paid", icon: FaCheckCircle, colorClass: "text-emerald-500" },
  { label: "Today Login", icon: FaUserClock, colorClass: "text-violet-500" },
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
  { id: "u13", name: "Ayesha Paul", email: "ayesha.paul@example.com", status: "Active", lastLogin: "1h ago", joinedOn: "10 Apr 2026", authProvider: "Google", type: "Paid" },
  { id: "u14", name: "Karan Gill", email: "karan.gill@example.com", status: "Active", lastLogin: "9h ago", joinedOn: "08 Apr 2026", authProvider: "Local", type: "Free" },
  { id: "u15", name: "Nora Ali", email: "nora.ali@example.com", status: "Suspended", lastLogin: "7d ago", joinedOn: "06 Apr 2026", authProvider: "Google", type: "Paid" },
  { id: "u16", name: "Zaid Khan", email: "zaid.khan@example.com", status: "Active", lastLogin: "3d ago", joinedOn: "05 Apr 2026", authProvider: "Local", type: "Free" },
  { id: "u17", name: "Ira Bose", email: "ira.bose@example.com", status: "Deleting", lastLogin: "11d ago", joinedOn: "03 Apr 2026", authProvider: "Google", type: "Free" },
  { id: "u18", name: "Rohan Mitra", email: "rohan.mitra@example.com", status: "Active", lastLogin: "5h ago", joinedOn: "01 Apr 2026", authProvider: "Local", type: "Paid" },
  { id: "u19", name: "Priya Kundu", email: "priya.kundu@example.com", status: "Active", lastLogin: "2h ago", joinedOn: "30 Mar 2026", authProvider: "Google", type: "Paid" },
  { id: "u20", name: "Aman Sethi", email: "aman.sethi@example.com", status: "Suspended", lastLogin: "13d ago", joinedOn: "27 Mar 2026", authProvider: "Local", type: "Free" },
  { id: "u21", name: "Neha Rao", email: "neha.rao@example.com", status: "Active", lastLogin: "1d ago", joinedOn: "25 Mar 2026", authProvider: "Google", type: "Paid" },
  { id: "u22", name: "Harsh Vyas", email: "harsh.vyas@example.com", status: "Deleting", lastLogin: "16d ago", joinedOn: "22 Mar 2026", authProvider: "Local", type: "Free" },
  { id: "u23", name: "Simran Das", email: "simran.das@example.com", status: "Active", lastLogin: "7h ago", joinedOn: "20 Mar 2026", authProvider: "Google", type: "Paid" },
  { id: "u24", name: "Tanmay Sen", email: "tanmay.sen@example.com", status: "Active", lastLogin: "4h ago", joinedOn: "18 Mar 2026", authProvider: "Local", type: "Free" },
  { id: "u25", name: "Mitali Ghosh", email: "mitali.ghosh@example.com", status: "Suspended", lastLogin: "6d ago", joinedOn: "16 Mar 2026", authProvider: "Google", type: "Paid" },
];

const ROWS_PER_PAGE = 10;

export default function UsersAdminPage() {
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [activeFilter, setActiveFilter] = useState<UserFilter>("Total");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const counts = useMemo(() => ({
    Total: users.length,
    Active: users.filter((u) => u.status === "Active").length,
    Suspended: users.filter((u) => u.status === "Suspended").length,
    Deleting: users.filter((u) => u.status === "Deleting").length,
    Local: users.filter((u) => u.authProvider === "Local").length,
    Google: users.filter((u) => u.authProvider === "Google").length,
    Free: users.filter((u) => u.type === "Free").length,
    Paid: users.filter((u) => u.type === "Paid").length,
    "Today Login": users.filter((u) => u.lastLogin.includes("h ago") || u.lastLogin.includes("m ago")).length,
  }), [users]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((item) => {
      const matchesOneFilter =
        activeFilter === "Total" ||
        item.status === activeFilter ||
        item.authProvider === activeFilter ||
        item.type === activeFilter ||
        (activeFilter === "Today Login" && (item.lastLogin.includes("h ago") || item.lastLogin.includes("m ago")));

      const matchesSearch = q.length === 0 || [item.name, item.email, item.status, item.authProvider, item.type, item.joinedOn].some((value) => value.toLowerCase().includes(q));
      return matchesOneFilter && matchesSearch;
    });
  }, [activeFilter, searchTerm, users]);

  return <section className="space-y-8" onClick={() => setOpenActionMenuFor(null)}>
    <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-5">
      {userSummaryCards.map((item) => {
        const Icon = item.icon;
        return <article key={item.label} onClick={(e) => { e.stopPropagation(); setActiveFilter(item.label); setCurrentPage(1); }} className="group min-w-[220px] cursor-pointer flex-none rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl sm:min-w-0 sm:flex-auto sm:p-5"><div className="mb-4 flex items-center justify-between"><h2 className={`text-sm font-medium ${item.colorClass} group-hover:text-orange-500`}>{item.label}</h2><Icon className={`text-lg ${item.colorClass}`} /></div><p className={`text-2xl font-bold ${item.colorClass}`}>{counts[item.label]}</p></article>;
      })}
    </div>

    <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:mx-0 sm:gap-3 sm:overflow-visible sm:px-0">
          {userSummaryCards.map((card) => {
            const active = activeFilter === card.label;
            return <button key={card.label} onClick={(e) => { e.stopPropagation(); setActiveFilter(card.label); setCurrentPage(1); }} className={`h-8 cursor-pointer rounded border px-4 font-semibold ${active ? "border-orange-500 bg-orange-500 text-white" : "border-gray-300 text-gray-700 hover:bg-gray-100"}`}>{card.label}</button>;
          })}
          <button onClick={(e) => { e.stopPropagation(); setUsers(initialUsers); setActiveFilter("Total"); setSearchTerm(""); setCurrentPage(1);  }} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-blue-500 text-blue-500 hover:bg-blue-500 hover:text-white" title="Refresh data"><FaSyncAlt /></button>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:w-auto">
          <button className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded border border-orange-500 bg-orange-500 px-4 text-sm font-semibold text-white hover:bg-orange-600"><FaPlus /> Create User</button>
          <div className="flex w-full items-center sm:w-auto">
            <input type="text" value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setCurrentPage(1); }} placeholder="Search..." className="h-9 w-full min-w-0 rounded-l border border-gray-300 px-3 text-sm" />
            <button className="flex h-9 w-10 cursor-pointer items-center justify-center rounded-r bg-gray-900 text-white"><FaSearch /></button>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
