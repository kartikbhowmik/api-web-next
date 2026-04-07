import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaHome } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboard() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Overview">
        <FaHome />
      </PageHead>
    </>
  );
}