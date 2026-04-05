"use client";

import Link from "next/link";
import { useState } from "react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/pyqs", label: "PYQs" },
  { href: "/blogs", label: "Blogs" },
  { href: "/courses", label: "Courses" },
];

export function SiteNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-20 bg-orange-50 shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          <span className="text-orange-500">Solved</span> PYQs
        </Link>

        <div className="hidden items-center space-x-6 font-medium md:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-orange-500">
              {link.label}
            </Link>
          ))}
          <Link href="/login" className="rounded bg-orange-500 px-3 py-1 text-white hover:bg-orange-600">
            Login
          </Link>
        </div>

        <button
          type="button"
          className="md:hidden"
          aria-label="Open menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {mobileOpen ? (
        <div className="fixed top-16 right-4 z-30 min-w-40 rounded-md bg-white shadow-md md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block px-4 py-2 hover:bg-gray-100"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/login"
            className="block px-4 py-2 font-bold text-orange-500 hover:bg-gray-100"
            onClick={() => setMobileOpen(false)}
          >
            Login
          </Link>
        </div>
      ) : null}
    </nav>
  );
}
