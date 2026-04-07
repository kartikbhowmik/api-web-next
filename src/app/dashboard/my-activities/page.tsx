import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaChartLine } from "react-icons/fa";

export const metadata: Metadata = {
  title: "My Activities",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardMyActivities() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="My Activities">
        <FaChartLine />
      </PageHead>
    </>
  );
}