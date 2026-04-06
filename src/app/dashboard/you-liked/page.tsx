import type { Metadata } from "next";
import { 
  FaThumbsUp
} from "react-icons/fa";

export const metadata: Metadata = {
  title: "You Liked", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "my Activities Page Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function UserDashboardYouLiked() {
  return (
    <>
      <h2 className="text-lg text-gray-700 font-bold text-right flex items-center gap-2">
        You Liked <FaThumbsUp className="inline-block"/>
      </h2>
    </>
  );
}