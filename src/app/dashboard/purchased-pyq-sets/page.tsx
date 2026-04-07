import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaCartArrowDown } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Purchased PYQs",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardPurchasedPYQs() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Purchased PYQs">
        <FaCartArrowDown />
      </PageHead>
    </>
  );
}