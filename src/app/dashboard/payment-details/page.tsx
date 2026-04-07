import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaCreditCard } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Payment Details",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardPaymentDetails() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Payment Details">
        <FaCreditCard />
      </PageHead>
    </>
  );
}