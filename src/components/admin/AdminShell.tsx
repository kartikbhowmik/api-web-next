"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import { extractApiError } from "@/lib/api-client";
import {
  FaBars,
  FaBlog,
  FaChartBar,
  FaChevronLeft,
  FaChevronRight,
  FaComments,
  FaEnvelope,
  FaFileAlt,
  FaGraduationCap,
  FaMoneyCheckAlt,
  FaPowerOff,
  FaRegUserCircle,
  FaUpload,
  FaUsers,
  FaWrench,
} from "react-icons/fa";

const navItems = [
  { href: "/dashboard/admin", label: "Analytics", icon: <FaChartBar /> },
  { href: "/dashboard/admin/blogs", label: "Blogs", icon: <FaBlog /> },
  { href: "/dashboard/admin/courses", label: "Courses", icon: <FaGraduationCap /> },
  { href: "/dashboard/admin/comments", label: "Comments", icon: <FaComments /> },
  { href: "/dashboard/admin/messages", label: "Messages", icon: <FaEnvelope /> },
  { href: "/dashboard/admin/pyqs", label: "PYQs", icon: <FaFileAlt /> },
  { href: "/dashboard/admin/pages", label: "Pages", icon: <FaFileAlt /> },
  { href: "/dashboard/admin/payments", label: "Payments", icon: <FaMoneyCheckAlt /> },
  { href: "/dashboard/admin/settings", label: "Settings", icon: <FaWrench /> },
  { href: "/dashboard/admin/users", label: "Users", icon: <FaUsers /> },
  { href: "/dashboard/admin/uploads", label: "Uploads", icon: <FaUpload /> },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("admin-sidebar-collapsed");
    setCollapsed(saved === "true");
  }, []);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("admin-sidebar-collapsed", String(next));
  };

  const pageTitle = navItems.find((item) => item.href === pathname)?.label ?? "Page";

  const logout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await axios.post("/api/v1/user/logout");
      router.replace("/user/login?logged_out=true");
      router.refresh();
    } catch (error) {
      setLogoutError(extractApiError(error).message);
    } finally {
      setIsLoggingOut(false);
      setProfileOpen(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <aside className={`bg-gray-900 text-white transition-all duration-300 ${collapsed ? "w-20" : "w-64"} ${mobileOpen ? "translate-x-0" : "-translate-x-full"} fixed z-40 h-full md:translate-x-0 md:relative flex flex-col justify-between`}>
        <div>
          <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-700">
            <div className="h-10 w-10 rounded-full bg-gray-700" />
            {!collapsed && <span className="text-lg font-semibold">Solved PYQs</span>}
          </div>
          <nav className="mt-4 space-y-2 px-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${pathname === item.href ? "bg-gray-800" : "hover:bg-gray-800"}`}>
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </Link>
            ))}
          </nav>
        </div>
        <div className="p-4">
          <button onClick={toggleCollapsed} className="w-full flex items-center justify-center gap-2 bg-gray-800 py-2 rounded-lg">
            {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {mobileOpen && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setMobileOpen(false)} />}

      <div className="flex flex-1 flex-col overflow-auto">
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen((p) => !p)} className="md:hidden"><FaBars /></button>
            <FaChartBar />
            <h1 className="text-xl font-semibold">{pageTitle}</h1>
          </div>
          <div className="relative">
            <button onClick={() => setProfileOpen((p) => !p)} className="text-2xl"><FaRegUserCircle /></button>
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white shadow-lg rounded-lg border">
                <div className="p-4 border-b">
                  <p className="font-semibold">Admin User</p>
                </div>
                <button onClick={logout} disabled={isLoggingOut} className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center gap-2">
                  <FaPowerOff /> {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="p-6">{children}</main>

        <footer className="bg-white border-t px-6 py-3 text-sm text-gray-500">© {new Date().getFullYear()} Solved PYQs Admin</footer>
        {logoutError && <div className="mx-6 mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{logoutError}</div>}
      </div>
    </div>
  );
}
