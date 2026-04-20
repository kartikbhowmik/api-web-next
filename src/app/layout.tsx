import type { Metadata } from "next";
import { cookies } from "next/headers";
import Navbar from "@/components/Navber";
import Footer from "@/components/Footer";
import { RouteLoadingProvider } from "@/components/loading/RouteLoadingProvider";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Solved PYQs",
    template: "%s - Solved PYQs",
  },
  description: "Previous Year Questions, Blogs, and courses for SSC, Railway, and Banking exams.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const isLoggedIn = Boolean(cookieStore.get("accessToken")?.value);

  return (
    <html lang="en">
      <body>
        <RouteLoadingProvider>
          <Navbar isLoggedIn={isLoggedIn} />
          {children}
          <Footer />
        </RouteLoadingProvider>
      </body>
    </html>
  );
}
