import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaCog } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Settings",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardSettings() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Settings">
        <FaCog />
      </PageHead>
    </>
  );
}