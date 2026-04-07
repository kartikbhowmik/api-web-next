import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaThumbsUp } from "react-icons/fa";

export const metadata: Metadata = {
  title: "You Liked",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardBookmarkedBlogs() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="You Liked">
        <FaThumbsUp />
      </PageHead>
    </>
  );
}