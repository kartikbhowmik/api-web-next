import type { Metadata } from "next";
import { 
  FaChalkboardTeacher
} from "react-icons/fa";

export const metadata: Metadata = {
  title: "Bookmarked Classes", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "my Activities Page Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function UserDashboardBookmarkedClasses() {
  return (
    <>
      <h2 className="text-lg text-gray-700 font-bold text-right flex items-center gap-2">
        Bookmarked Classes <FaChalkboardTeacher className="inline-block"/>
      </h2>
    </>
  );
}