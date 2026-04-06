import type { Metadata } from "next";
import { 
  FaFileAlt
} from "react-icons/fa";

export const metadata: Metadata = {
  title: "Bookmarked PYQs", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "my Activities Page Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function UserDashboardBookmarkedPYQs() {
  return (
    <>
      <h2 className="text-lg text-gray-700 font-bold text-right flex items-center gap-2">
        Bookmarked PYQs <FaFileAlt className="inline-block"/>
      </h2>
    </>
  );
}