"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
import { usePathname, useRouter } from "next/navigation";
import { useSidebar } from "@/app/context/SidebarContext";
import { extractApiError } from "@/lib/api-client";
import {
  FaArrowLeft,
  FaSignOutAlt,
  FaHome,
  FaChartLine,
  FaCartArrowDown,
  FaCreditCard,
  FaFileAlt,
  FaChalkboardTeacher,
  FaBlog,
  FaComments,
  FaThumbsUp,
  FaEnvelope,
  FaCog,
  FaUserShield,
  FaExternalLinkAlt,
} from "react-icons/fa";

const Sidebar = ({ isAdmin }: { isAdmin: boolean }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { isOpen, setOpen } = useSidebar();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuItems = [
    { name: "Overview", href: "/dashboard", icon: <FaHome /> },
    { name: "My Activities", href: "/dashboard/my-activities", icon: <FaChartLine /> },
    { name: "Purchased PYQs", href: "/dashboard/purchased-pyq-sets", icon: <FaCartArrowDown /> },
    { name: "Payment Details", href: "/dashboard/payment-details", icon: <FaCreditCard /> },
    { name: "Bookmarked PYQs", href: "/dashboard/bookmarked-pyqs", icon: <FaFileAlt /> },
    { name: "Bookmarked Classes", href: "/dashboard/bookmarked-classes", icon: <FaChalkboardTeacher /> },
    { name: "Bookmarked Blogs", href: "/dashboard/bookmarked-blogs", icon: <FaBlog /> },
    { name: "Your Comments", href: "/dashboard/your-comments", icon: <FaComments /> },
    { name: "You Liked", href: "/dashboard/you-liked", icon: <FaThumbsUp /> },
    { name: "Your Messages", href: "/dashboard/your-messages", icon: <FaEnvelope /> },
    { name: "Settings", href: "/dashboard/settings", icon: <FaCog /> },
  ];

  const handleLogout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);

    try {
      await axios.post("/api/v1/user/logout");
      router.replace("/user/login?logged_out=true");
      router.refresh();
    } catch (error) {
      const parsedError = extractApiError(error);
      setLogoutError(parsedError.message);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {isOpen && <div onClick={() => setOpen(false)} className="fixed inset-0 bg-black/50 z-40 md:hidden" />}

      <aside
        className={`${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 fixed md:relative z-[60] top-0 left-0 bottom-0 w-full md:w-80 md:h-auto h-screen overflow-y-auto bg-white border-r border-orange-500 py-6`}
      >
        <button
          onClick={() => setOpen(false)}
          className="md:hidden absolute right-4 top-6 bg-gray-200 p-2 rounded-md"
        >
          <FaArrowLeft />
        </button>

        <div className="flex flex-col items-center px-4">
          <div className="relative w-40 h-40 mb-4">
            <Image
              src="https://solvedpyqs.s3.ap-south-1.amazonaws.com/public/imgs/users/kartik.jpg"
              alt="User"
              fill
              className="rounded-full border-2 border-orange-500 object-cover"
            />
          </div>
          <div className="text-center">
            <h1 className="text-orange-500 font-bold text-lg">Kartik Bhowmik</h1>
            <p className="text-gray-500 text-sm truncate w-64">kartikbhowmik158@gmail.com</p>
          </div>
          {logoutError && (
            <div className="mt-3 w-full rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {logoutError}
            </div>
          )}
          <div className="mt-4 flex items-center gap-2">
            {isAdmin && (
              <Link
                href="/dashboard/admin"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black hover:bg-gray-900 px-3 py-2 text-white rounded-md flex items-center justify-center transition"
                aria-label="Open admin dashboard"
                title="Open admin dashboard"
              >
                <FaUserShield />
              </Link>
            )}
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="cursor-pointer bg-red-500 hover:bg-red-600 disabled:bg-red-300 px-4 py-1.5 text-white rounded-md flex items-center gap-2 transition disabled:cursor-not-allowed"
            >
              <FaSignOutAlt /> {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>

        <nav className="mt-8">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 p-4 pl-10 font-medium transition-all ${
                pathname === item.href ? "bg-orange-400 text-white" : "text-orange-400 hover:bg-slate-100"
              }`}
            >
              <span className="text-lg">{item.icon}</span> {item.name}
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
