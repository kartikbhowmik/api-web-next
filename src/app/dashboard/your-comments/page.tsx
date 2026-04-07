import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaComments } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Your Comments",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardYourComments() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Your Comments">
        <FaComments />
      </PageHead>
    </>
  );
}