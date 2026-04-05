import type { Metadata } from "next";
import Navbar from "@/components/Navber";
import Footer from "@/components/Footer";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Solved PYQs",
    template: "%s - Solved PYQs", // This adds the suffix automatically
  },
  description: "Previous Year Questions, Blogs, and courses for SSC, Railway, and Banking exams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}