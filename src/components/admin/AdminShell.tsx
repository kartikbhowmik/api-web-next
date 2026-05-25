"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import { extractApiError } from "@/lib/api-client";
import {
  FaBars,
  FaBell,
  FaBlog,
  FaChartBar,
  FaChevronLeft,
  FaChevronRight,
  FaComments,
  FaCreditCard,
  FaEnvelope,
  FaFileAlt,
  FaGraduationCap,
  FaRegFile,
  FaSlidersH,
  FaSignOutAlt,
  FaUpload,
  FaUsers,
} from "react-icons/fa";

const navItems = [
  { href: "/dashboard/admin", label: "Analytics", icon: <FaChartBar /> },
  { href: "/dashboard/admin/blogs", label: "Blogs", icon: <FaBlog /> },
  { href: "/dashboard/admin/courses", label: "Courses", icon: <FaGraduationCap /> },
  { href: "/dashboard/admin/comments", label: "Comments", icon: <FaComments /> },
  { href: "/dashboard/admin/messages", label: "Messages", icon: <FaEnvelope /> },
  { href: "/dashboard/admin/pyqs", label: "PYQs", icon: <FaRegFile /> },
  { href: "/dashboard/admin/pages", label: "Pages", icon: <FaFileAlt /> },
  { href: "/dashboard/admin/payments", label: "Payments", icon: <FaCreditCard /> },
  { href: "/dashboard/admin/settings", label: "Settings", icon: <FaSlidersH /> },
  { href: "/dashboard/admin/storage", label: "Storage", icon: <FaUpload /> },
  { href: "/dashboard/admin/users", label: "Users", icon: <FaUsers /> },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("admin-sidebar-collapsed");
    setCollapsed(saved === "true");
  }, []);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("admin-sidebar-collapsed", String(next));
  };

  const activeNavItem = navItems.find((item) => item.href === pathname);
  const pageTitle = activeNavItem?.label ?? "Page";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      await axios.post("/api/v1/user/logout");
      router.replace("/user/login?logged_out=true");
      router.refresh();
    } catch (error) {
      alert(extractApiError(error).message);
    } finally {
      setIsLoggingOut(false);
      setProfileOpen(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <aside className={`bg-gray-900 text-white transition-all duration-300 flex flex-col justify-between fixed z-40 md:relative h-full ${collapsed ? "w-20" : "w-64"} ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <div>
          <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-700">
            <Image
              src="/favicon.ico"
              alt="Solved PYQs logo"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover"
            />
            {!collapsed && <span className="text-lg font-semibold">Solved PYQs</span>}
          </div>
          <nav className="mt-4 space-y-2 px-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${pathname === item.href ? "bg-gray-800" : "hover:bg-gray-800"}`}>
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </Link>
            ))}
          </nav>
        </div>

        <div className="p-4">
          <button onClick={toggleCollapsed} className="w-full flex items-center justify-center gap-2 bg-gray-800 py-2 rounded-lg cursor-pointer">
            {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {mobileOpen && <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setMobileOpen(false)} />}

      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen((p) => !p)} className="md:hidden"><FaBars /></button>
            {activeNavItem?.icon ?? <FaChartBar />}
            <h1 className="text-xl font-semibold">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button onClick={() => setNotifyOpen((p) => !p)} className="cursor-pointer"><FaBell /></button>
              {notifyOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white shadow-lg rounded-lg z-20">
                  <div className="p-4 border-b"><p className="font-semibold">Notifications</p></div>
                  <div className="p-4 text-sm text-gray-600">No new notifications</div>
                </div>
              )}
            </div>

            <div className="relative">
              <Image
                onClick={() => setProfileOpen((p) => !p)}
                src="https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/imgs/users/kartik.jpg"
                alt="Admin user"
                width={40}
                height={40}
                className="rounded-full w-10 h-10 cursor-pointer border-2 border-black"
              />
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white shadow-lg rounded-lg z-20">
                  <div className="p-4 border-b">
                    <p className="font-semibold">Kartik Bhowmik</p>
                    <p className="text-sm text-gray-500">admin@solvedpyqs.com</p>
                  </div>
                  <button onClick={logout} disabled={isLoggingOut} className="w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed">
                    <FaSignOutAlt /> {isLoggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
        <footer className="bg-white border-t px-6 py-3 text-sm text-gray-500">© 2026 Solved PYQs Admin</footer>
      </div>
    </div>
  );
}
