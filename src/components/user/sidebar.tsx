"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  FaArrowLeft, FaSignOutAlt, FaHome, 
  FaChartLine,
  FaCartArrowDown, FaCreditCard, FaFileAlt, 
  FaChalkboardTeacher, FaBlog, FaComments, 
  FaThumbsUp, FaEnvelope, FaCog 
} from "react-icons/fa";


const Sidebar = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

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

  return (
    <>
      {/* Mobile Toggle (Visible only on small screens when sidebar is closed) */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="md:hidden fixed top-4 left-4 z-30 bg-orange-500 text-white p-2 rounded-md"
        >
          Menu
        </button>
      )}

      <aside
        className={`${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 fixed md:relative z-40 md:z-0 top-0 left-0 bottom-0 w-80 overflow-y-auto bg-white border-r border-orange-500 py-6`}
      >
        {/* Close Button Mobile */}
        <button
          onClick={() => setIsOpen(false)}
          className="md:hidden absolute right-4 top-6 bg-gray-200 hover:bg-gray-300 p-2 rounded-md transition"
        >
          <FaArrowLeft />
        </button>

        {/* User Profile Section */}
        <div className="flex flex-col items-center px-4">
          <div className="relative w-40 h-40 md:w-44 md:h-44 mb-4">
            <Image
              src="/assets/uploads/users/kartik.jpg" // Ensure this exists in public/
              alt="User Logo"
              fill
              className="rounded-full border-2 border-orange-500 object-cover"
            />
          </div>
          <div className="text-center">
            <h1 className="text-orange-500 font-bold text-lg leading-tight">Kartik Bhowmik</h1>
            <p className="text-gray-500 text-sm truncate w-64">kartikbhowmik158@gmail.com</p>
          </div>
          
          <button className="cursor-pointer mt-4 bg-red-500 hover:bg-red-600 px-6 py-1.5 text-white rounded-md font-semibold flex items-center gap-2 transition">
            <FaSignOutAlt /> Logout
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="mt-8">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)} // Close on mobile after click
                className={`flex items-center gap-3 p-4 pl-10 font-medium transition-all duration-300 ${
                  isActive 
                    ? "bg-orange-400 text-white shadow-inner" 
                    : "text-orange-400 hover:bg-slate-100 hover:text-black"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
        />
      )}
    </>
  );
};

export default Sidebar;