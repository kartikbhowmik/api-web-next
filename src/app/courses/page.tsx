import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Courses", // This will display as "PYQs | Solved PYQs" in the browser tab
  description: "Courses Meta Description Download and practice Previous Year Questions for competitive exams.",
};

export default function CoursesPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <h1 className="text-4xl font-bold text-gray-800">
        Courses Page
      </h1>
      <p className="text-gray-600 mt-4">
        Browse all Courses here.
      </p>
    </div>
  );
}