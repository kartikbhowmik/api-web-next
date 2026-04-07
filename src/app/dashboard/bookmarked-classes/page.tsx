import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaChalkboardTeacher } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Bookmarked Classes",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardBookmarkedClasses() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Bookmarked Classes">
        <FaChalkboardTeacher />
      </PageHead>
    </>
  );
}