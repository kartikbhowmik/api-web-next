import type { Metadata } from "next";
import { 
  FaComments
} from "react-icons/fa";

export const metadata: Metadata = {
  title: "Your Comments", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "my Activities Page Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function UserDashboardYourComments() {
  return (
    <>
      <h2 className="text-lg text-gray-700 font-bold text-right flex items-center gap-2">
        Your Comments <FaComments className="inline-block"/>
      </h2>
    </>
  );
}