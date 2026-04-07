import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaFileAlt } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Bookmarked PYQs",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardBookmarkedPYQs() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Bookmarked PYQs">
        <FaFileAlt />
      </PageHead>
    </>
  );
}