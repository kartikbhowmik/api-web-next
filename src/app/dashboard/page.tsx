import type { Metadata } from "next";
import { 
  FaHome, 
} from "react-icons/fa";
import MobileGreeting from "@/components/alerts/MobileGreatingAlert";

export const metadata: Metadata = {
  title: "Dashboard", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "Dashboard Page Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function UserDashboard() {
  return (
    <>
      <h2 className="text-lg text-gray-700 font-bold text-right flex items-center gap-2">
        Overview <FaHome className="inline-block"/>
      </h2>

      <MobileGreeting userName="Kartik Bhowmik"/>
    </>
  );
}