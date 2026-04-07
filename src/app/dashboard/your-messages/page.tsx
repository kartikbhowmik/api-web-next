import type { Metadata } from "next";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";
import PageHead from "@/components/user/pageHeadingandMessage";
import { FaEnvelope } from "react-icons/fa";

export const metadata: Metadata = {
  title: "Your Messages",
  description: "Dashboard Page Meta Description",
};

export default function UserDashboardYourMessages() {
  return (
    <>
      <MobileGreeting userName="Kartik Bhowmik" />
      <PageHead userName="Kartik Bhowmik" pageName="Your Messages">
        <FaEnvelope />
      </PageHead>
    </>
  );
}