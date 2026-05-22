"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation"; // 1. Import usePathname
import { FaFacebookF, FaInstagram, FaYoutube, FaTelegramPlane, FaArrowUp } from "react-icons/fa";

const Footer = () => {
  const [showScroll, setShowScroll] = useState(false);
  const currentYear = new Date().getFullYear();
  const pathname = usePathname(); // 2. Get current path
  const isAdminDashboard = pathname === "/dashboard/admin" || pathname.startsWith("/dashboard/admin/");

  // Helper to determine link color
  const getLinkStyle = (path: string) => 
    pathname === path ? "text-orange-500 font-medium" : "hover:text-orange-500 transition";

  useEffect(() => {
    const checkScrollTop = () => {
      if (!showScroll && window.pageYOffset > 400) {
        setShowScroll(true);
      } else if (showScroll && window.pageYOffset <= 400) {
        setShowScroll(false);
      }
    };

    window.addEventListener("scroll", checkScrollTop);
    return () => window.removeEventListener("scroll", checkScrollTop);
  }, [showScroll]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isAdminDashboard) {
    return null;
  }

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <h3 className="text-2xl font-bold text-orange-500 mb-3">Solved PYQs</h3>
            <p className="text-sm leading-relaxed">
              Master competitive exams with expertly solved Previous Year
              Questions, smart filters, and video explanations.
            </p>
          </div>

          {/* Important Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Important Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/page/about-us" className={getLinkStyle("/page/about-us")}>About Us</Link></li>
              <li><Link href="/contact-us" className={getLinkStyle("/contact-us")}>Contact Us</Link></li>
              <li><Link href="/page/privacy-policy" className={getLinkStyle("/page/privacy-policy")}>Privacy Policy</Link></li>
              <li><Link href="/page/refund-policy" className={getLinkStyle("/page/refund-policy")}>Refund Policy</Link></li>
              <li><Link href="/page/disclaimer" className={getLinkStyle("/page/disclaimer")}>Disclaimer</Link></li>
            </ul>
          </div>

          {/* Important Pages */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Important Pages</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/pyqs" className={getLinkStyle("/pyqs")}>PYQs</Link></li>
              <li><Link href="/courses" className={getLinkStyle("/courses")}>Courses</Link></li>
              <li><Link href="/blogs" className={getLinkStyle("/blogs")}>Blogs</Link></li>
              <li><Link href="/user/login" className={getLinkStyle("/user/login")}>Login</Link></li>
              <li><Link href="/user/register" className={getLinkStyle("/user/register")}>Register</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Follow Us</h4>
            <div className="flex space-x-4">
              <SocialIcon href="https://facebook.com" icon={<FaFacebookF />} />
              <SocialIcon href="https://instagram.com" icon={<FaInstagram />} />
              <SocialIcon href="https://youtube.com/@solvedpyqs" icon={<FaYoutube />} />
              <SocialIcon href="https://telegram.org" icon={<FaTelegramPlane />} />
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 text-center text-sm">
          © {currentYear} Solved PYQs. All rights reserved.
        </div>
      </div>

      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 z-50 flex items-center justify-center w-10 h-10 rounded bg-orange-500 text-white shadow-lg transition-all duration-300 hover:bg-orange-600 hover:scale-110 cursor-pointer ${
          showScroll ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        aria-label="Scroll to top"
      >
        <FaArrowUp />
      </button>
    </footer>
  );
};

const SocialIcon = ({ href, icon }: { href: string; icon: React.ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-800 hover:bg-orange-500 transition text-white"
  >
    {icon}
  </a>
);

export default Footer;
