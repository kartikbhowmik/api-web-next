import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaBlog } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Bookmarked Blogs",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardBookmarkedBlogs() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Bookmarked Blogs">
        <FaBlog />
      </PageHead>
    </>
  );
}