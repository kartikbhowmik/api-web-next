import type { Metadata } from "next";
import Navbar from "@/components/Navber";
import Footer from "@/components/Footer";

import "./globals.css";

export const metadata: Metadata = {
  title: "Solved PYQs",
  description: "Previous Year Questiions, Blogs, courses for ssc, railway, banking exams",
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