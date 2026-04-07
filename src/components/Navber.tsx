"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Helper to check if a link is active
  const isActive = (path: string) => pathname === path;

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "PYQs", href: "/pyqs" },
    { name: "Courses", href: "/courses" },
    { name: "Blogs", href: "/blogs" },
  ];

  return (
    <nav className="bg-orange-50 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Left: Logo */}
          <Link href="/" className="text-xl font-bold cursor-pointer">
            <span className="text-orange-500">Solved</span> PYQs
          </Link>

          {/* Right: Desktop Menu */}
          <div className="hidden md:flex md:items-center space-x-6 font-medium">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`${
                  isActive(link.href) ? "text-orange-500" : "hover:text-orange-500"
                } transition-colors`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/user/login"
              className="bg-orange-500 py-1.5 px-4 text-white hover:bg-orange-600 rounded transition-colors"
            >
              Login
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden focus:outline-none text-gray-600"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              {isOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-md rounded-md fixed top-16 right-4 min-w-[160px] py-2 border border-gray-100">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`block px-4 py-2 hover:bg-gray-100 ${
                isActive(link.href) ? "font-bold text-orange-500" : "text-gray-700"
              }`}
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/user/login"
            onClick={() => setIsOpen(false)}
            className={`block px-4 py-2 hover:bg-gray-100 border-t border-gray-50 mt-1 ${
                isActive("/login") ? "font-bold text-orange-500" : "text-gray-700"
            }`}
            >
            Login
            </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;